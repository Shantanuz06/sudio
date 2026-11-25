import fs from 'node:fs'
import path from 'node:path'
import { bundle } from '@remotion/bundler'
import { ensureBrowser, renderMedia, selectComposition } from '@remotion/renderer'
import { buildIndividualProject } from '../shared/derive-project'
import { hydrateProjectForRender } from '../shared/media'
import type { RenderJob, RenderMode, RenderOutput } from '../shared/jobs'
import { createId, nowIso, validateProject, type Project } from '../shared/project'
import { PUBLIC_BASE_URL, REMOTION_ENTRY, RENDER_DIR } from './paths'
import { saveJob } from './store'

export class RenderBusyError extends Error {
  constructor() {
    super('Another render job is already running. Wait for it to finish and try again.')
    this.name = 'RenderBusyError'
  }
}

let activeJobId: string | null = null
let serveUrlPromise: Promise<string> | null = null
let browserPromise: Promise<unknown> | null = null

export const getActiveJobId = (): string | null => activeJobId

function sanitizeName(value: string): string {
  const sanitized = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)
  return sanitized || 'sponsor'
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

async function getServeUrl(): Promise<string> {
  if (!serveUrlPromise) {
    serveUrlPromise = bundle({ entryPoint: REMOTION_ENTRY }).catch((error) => {
      serveUrlPromise = null
      throw error
    })
  }
  return serveUrlPromise
}

async function ensureBrowserReady(): Promise<void> {
  if (!browserPromise) {
    browserPromise = ensureBrowser().catch((error) => {
      browserPromise = null
      throw error
    })
  }
  await browserPromise
}

async function renderProjectToFile(
  serveUrl: string,
  project: Project,
  outputLocation: string,
  onProgress: (progress: number) => void,
): Promise<void> {
  const inputProps = { project }
  const composition = await selectComposition({
    serveUrl,
    id: 'ProjectVideo',
    inputProps,
  })

  await renderMedia({
    composition,
    serveUrl,
    inputProps,
    codec: 'h264',
    outputLocation,
    onProgress: ({ progress }) => onProgress(progress),
  })
}

export function startRenderJob(project: Project, mode: RenderMode): RenderJob {
  const validation = validateProject(project)
  if (!validation.valid) {
    throw new Error(`Project is not valid: ${validation.errors.join('; ')}`)
  }
  if (activeJobId) {
    throw new RenderBusyError()
  }
  if (mode === 'individual' && project.sponsors.length === 0) {
    throw new Error('Add at least one sponsor before rendering individual videos.')
  }

  const now = nowIso()
  const job: RenderJob = {
    id: createId(),
    projectId: project.id,
    mode,
    status: 'queued',
    progress: 0,
    outputs: [],
    createdAt: now,
    updatedAt: now,
  }

  saveJob(job)
  activeJobId = job.id
  void runJob(project, job).finally(() => {
    if (activeJobId === job.id) {
      activeJobId = null
    }
  })
  return job
}

async function runJob(project: Project, job: RenderJob): Promise<void> {
  let lastProgressWrite = 0
  const writeProgress = (force = false) => {
    const now = Date.now()
    if (force || now - lastProgressWrite > 300) {
      lastProgressWrite = now
      saveJob(job)
    }
  }
  const reportProgress = (progress: number) => {
    job.progress = Math.min(1, Math.max(0, progress))
    writeProgress()
  }

  try {
    job.status = 'bundling'
    job.progress = 0
    writeProgress(true)

    await ensureBrowserReady()
    const serveUrl = await getServeUrl()

    job.status = 'rendering'
    writeProgress(true)

    const outputDir = path.join(RENDER_DIR, project.id, job.id)
    fs.mkdirSync(outputDir, { recursive: true })

    const outputs: RenderOutput[] = []

    if (job.mode === 'combined') {
      const fileName = 'combined.mp4'
      const hydrated = hydrateProjectForRender(project, PUBLIC_BASE_URL)
      await renderProjectToFile(
        serveUrl,
        hydrated,
        path.join(outputDir, fileName),
        reportProgress,
      )
      outputs.push({
        label: 'Combined video',
        fileName,
        url: `/renders/${project.id}/${job.id}/${fileName}`,
      })
      job.outputs = outputs
      job.progress = 1
      writeProgress(true)
    } else {
      const sponsorCount = project.sponsors.length
      for (let index = 0; index < sponsorCount; index += 1) {
        const sponsor = project.sponsors[index]
        const derived = buildIndividualProject(project, sponsor.id)
        const hydrated = hydrateProjectForRender(derived, PUBLIC_BASE_URL)
        const fileName = `sponsor-${index + 1}-${sanitizeName(sponsor.sponsorName)}.mp4`
        await renderProjectToFile(
          serveUrl,
          hydrated,
          path.join(outputDir, fileName),
          (progress) => reportProgress((index + progress) / sponsorCount),
        )
        outputs.push({
          label: `Sponsor: ${sponsor.sponsorName}`,
          fileName,
          url: `/renders/${project.id}/${job.id}/${fileName}`,
          sponsorId: sponsor.id,
        })
        job.outputs = [...outputs]
        reportProgress((index + 1) / sponsorCount)
        writeProgress(true)
      }
      job.progress = 1
    }

    job.status = 'completed'
    writeProgress(true)
  } catch (error) {
    job.status = 'failed'
    job.error = errorMessage(error)
    writeProgress(true)
  }
}
