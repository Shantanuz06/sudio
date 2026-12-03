import './remotion-compat'
import fs from 'node:fs'
import path from 'node:path'
import { bundle } from '@remotion/bundler'
import { ensureBrowser, renderMedia, selectComposition } from '@remotion/renderer'
import { buildIndividualProject } from '../shared/derive-project'
import {
  getDeepdaanSponsors,
  sanitizeFileName,
  validateDeepdaanProject,
} from '../shared/deepdaan'
import { hydrateProjectForRender } from '../shared/media'
import type { RenderJob, RenderMode, RenderOutput } from '../shared/jobs'
import {
  createId,
  getProjectRenderDimensions,
  nowIso,
  validateProject,
  type Project,
} from '../shared/project'
import { PUBLIC_BASE_URL, REMOTION_ENTRY, RENDER_DIR } from './paths'
import { saveJob } from './store'
import { tryEnsureThumbnail } from './thumbnails'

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
  sponsorId?: string,
): Promise<void> {
  const dimensions = getProjectRenderDimensions(project, sponsorId)
  const renderProject: Project = {
    ...project,
    width: dimensions.width,
    height: dimensions.height,
  }
  const inputProps = sponsorId
    ? { project: renderProject, sponsorId }
    : { project: renderProject }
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
  if (project.kind === 'deepdaan') {
    if (mode === 'combined') {
      throw new Error('Deepdaan projects render individual sponsor videos only.')
    }
    const deepdaanValidation = validateDeepdaanProject(project, true)
    if (!deepdaanValidation.valid) {
      throw new Error(`Project is not valid: ${deepdaanValidation.errors.join('; ')}`)
    }
    if (getDeepdaanSponsors(project).length === 0) {
      throw new Error('Add at least one sponsor before rendering videos.')
    }
  } else if (mode === 'individual' && project.sponsors.length === 0) {
    throw new Error('Add at least one sponsor before rendering individual videos.')
  }
  if (!validation.valid) {
    throw new Error(`Project is not valid: ${validation.errors.join('; ')}`)
  }
  if (activeJobId) {
    throw new RenderBusyError()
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

    if (project.kind === 'deepdaan') {
      const sponsors = getDeepdaanSponsors(project)
      const hydrated = hydrateProjectForRender(project, PUBLIC_BASE_URL)
      const usedNames = new Map<string, number>()
      for (let index = 0; index < sponsors.length; index += 1) {
        const sponsor = sponsors[index]
        const baseName = sanitizeFileName(sponsor.name) || `sponsor-${index + 1}`
        const count = (usedNames.get(baseName) ?? 0) + 1
        usedNames.set(baseName, count)
        const fileName = `${baseName}${count > 1 ? `-${count}` : ''}.mp4`
        const startedAt = nowIso()
        await renderProjectToFile(
          serveUrl,
          hydrated,
          path.join(outputDir, fileName),
          (progress) => reportProgress((index + progress) / sponsors.length),
          sponsor.id,
        )
        const finishedAt = nowIso()
        outputs.push({
          label: sponsor.name || `Sponsor ${index + 1}`,
          fileName,
          url: `/renders/${project.id}/${job.id}/${fileName}`,
          sponsorId: sponsor.id,
          startedAt,
          finishedAt,
        })
        job.outputs = [...outputs]
        reportProgress((index + 1) / sponsors.length)
        writeProgress(true)
      }
      job.progress = 1
    } else if (job.mode === 'combined') {
      const fileName = 'combined.mp4'
      const hydrated = hydrateProjectForRender(project, PUBLIC_BASE_URL)
      const startedAt = nowIso()
      await renderProjectToFile(
        serveUrl,
        hydrated,
        path.join(outputDir, fileName),
        reportProgress,
      )
      const finishedAt = nowIso()
      outputs.push({
        label: 'Combined video',
        fileName,
        url: `/renders/${project.id}/${job.id}/${fileName}`,
        startedAt,
        finishedAt,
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
        const fileName = `sponsor-${index + 1}-${sanitizeFileName(sponsor.sponsorName) || 'sponsor'}.mp4`
        const startedAt = nowIso()
        await renderProjectToFile(
          serveUrl,
          hydrated,
          path.join(outputDir, fileName),
          (progress) => reportProgress((index + progress) / sponsorCount),
          sponsor.id,
        )
        const finishedAt = nowIso()
        outputs.push({
          label: `Sponsor: ${sponsor.sponsorName}`,
          fileName,
          url: `/renders/${project.id}/${job.id}/${fileName}`,
          sponsorId: sponsor.id,
          startedAt,
          finishedAt,
        })
        job.outputs = [...outputs]
        reportProgress((index + 1) / sponsorCount)
        writeProgress(true)
      }
      job.progress = 1
    }

    job.status = 'completed'
    for (const output of job.outputs) {
      try {
        output.sizeBytes = fs.statSync(path.join(outputDir, output.fileName)).size
      } catch {
        // Size is best-effort metadata.
      }
      await tryEnsureThumbnail(project.id, job.id, output.fileName)
    }
    writeProgress(true)
  } catch (error) {
    job.status = 'failed'
    job.error = errorMessage(error)
    writeProgress(true)
  }
}
