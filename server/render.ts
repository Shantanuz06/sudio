import './remotion-compat'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { bundle } from '@remotion/bundler'
import {
  ensureBrowser,
  renderMedia,
  selectComposition,
  type Bitrate,
  type X264Preset,
} from '@remotion/renderer'
import { getStartSegmentTailSponsors, validateStartSegmentTailProject } from '../shared/start-segment-tail'
import { buildIndividualProject } from '../shared/derive-project'
import { hydrateProjectForRender } from '../shared/media'
import type {
  StartSegmentTailProject,
  StartSegmentTailSponsor,
  Project,
} from '../shared/project'
import {
  createId,
  getMediaById,
  getProjectRenderDimensions,
  nowIso,
  validateProject,
} from '../shared/project'
import type { RenderJob, RenderMode, RenderOutput } from '../shared/jobs'
import { PUBLIC_BASE_URL, REMOTION_ENTRY, RENDER_DIR, ROOT_DIR } from './paths'
import { MEDIA_ACCESS_TOKEN } from './auth'
import { saveJob } from './store'
import { tryEnsureThumbnail } from './thumbnails'
import { resolveFfmpegPath } from './whatsapp-media'

const execFileAsync = promisify(execFile)

const X264_PRESETS: readonly X264Preset[] = [
  'ultrafast',
  'superfast',
  'veryfast',
  'faster',
  'fast',
  'medium',
  'slow',
  'slower',
  'veryslow',
  'placebo',
]

interface RenderOptions {
  concurrency: number
  x264Preset: X264Preset
  crf: number
  audioBitrate: Bitrate
  jpegQuality: number
  offthreadVideoThreads: number
}

interface FrameSpan {
  startFrame: number
  endFrame: number
}

interface StartSegmentTailSegmentPlan {
  sponsor: StartSegmentTailSponsor
  index: number
  fileName: string
  headFrames: number
  middleFrames: number
  tailFrames: number
}

interface AudioVariant {
  plan: StartSegmentTailSegmentPlan
  headPath: string
  tailPath: string
}

interface RenderProjectOptions {
  sponsorId?: string
  frameRange?: [number, number] | null
  audioCodec?: 'aac' | 'pcm-16'
}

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

function parsePositiveInt(value: string | undefined): number | null {
  if (!value) {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : null
}

function parseFiniteNumber(value: string | undefined): number | null {
  if (!value) {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

function getRenderOptions(): RenderOptions {
  const cpus = os.cpus().length || 1
  const concurrency =
    parsePositiveInt(process.env.RENDER_CONCURRENCY) ??
    Math.max(1, Math.min(8, Math.floor(cpus / 2)))
  const presetValue = process.env.RENDER_X264_PRESET ?? 'veryfast'
  const x264Preset = X264_PRESETS.includes(presetValue as X264Preset)
    ? (presetValue as X264Preset)
    : 'veryfast'
  const crfValue = parseFiniteNumber(process.env.RENDER_CRF) ?? 20
  const crf = Math.min(51, Math.max(0, Math.round(crfValue)))
  const audioBitrateValue = process.env.RENDER_AUDIO_BITRATE ?? '192k'
  const audioBitrate = (/^\d+[kKmM]$/.test(audioBitrateValue)
    ? audioBitrateValue
    : '192k') as Bitrate
  const jpegQualityValue = parseFiniteNumber(process.env.RENDER_JPEG_QUALITY) ?? 90
  const jpegQuality = Math.min(100, Math.max(1, Math.round(jpegQualityValue)))
  const offthreadVideoThreads =
    parsePositiveInt(process.env.RENDER_OFFTHREAD_VIDEO_THREADS) ?? 4

  return {
    concurrency,
    x264Preset,
    crf,
    audioBitrate,
    jpegQuality,
    offthreadVideoThreads,
  }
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

function localMediaPath(project: Project, mediaId: string | undefined): string | null {
  const media = getMediaById(project, mediaId)
  if (!media || !media.url.startsWith('/')) {
    return null
  }
  const relative = media.url.replace(/^\/+/, '')
  if (!relative.startsWith('uploads/')) {
    return null
  }
  const uploadsRoot = path.resolve(ROOT_DIR, 'uploads')
  const absolute = path.resolve(ROOT_DIR, relative)
  if (absolute !== uploadsRoot && !absolute.startsWith(`${uploadsRoot}${path.sep}`)) {
    return null
  }
  return fs.existsSync(absolute) ? absolute : null
}

function buildStartSegmentTailPlans(project: StartSegmentTailProject): StartSegmentTailSegmentPlan[] {
  const sponsors = getStartSegmentTailSponsors(project)
  const headFrames = Math.max(
    1,
    Math.round(project.startSegmentTail.head.endFrame - project.startSegmentTail.head.startFrame),
  )
  const tailFrames = Math.max(
    1,
    Math.round(project.startSegmentTail.tail.endFrame - project.startSegmentTail.tail.startFrame),
  )
  return sponsors.map((sponsor, index) => {
    const middleFrames = Math.max(
      1,
      Math.round(sponsor.segment.endFrame - sponsor.segment.startFrame),
    )
    return {
      sponsor,
      index,
      fileName: `${index + 1}.mp4`,
      headFrames,
      middleFrames,
      tailFrames,
    }
  })
}

function isBaseAudioMuted(project: StartSegmentTailProject, sponsor: StartSegmentTailSponsor): boolean {
  const base = getMediaById(project, project.startSegmentTail.baseVideoMediaId)
  return sponsor.muteBaseAudio === true || base?.hasAudio === false
}

function canUseFfmpegStartSegmentTail(
  project: StartSegmentTailProject,
  plans: StartSegmentTailSegmentPlan[],
): boolean {
  if (plans.length === 0) {
    return false
  }
  const config = project.startSegmentTail
  if ((config.headMedia?.length ?? 0) > 0 || (config.tailMedia?.length ?? 0) > 0) {
    return false
  }
  if (getMediaById(project, config.logoMediaId)) {
    return false
  }
  if (getMediaById(project, config.backgroundMusic.mediaId)) {
    return false
  }
  if (getMediaById(project, config.voice.mediaId)) {
    return false
  }

  const base = getMediaById(project, config.baseVideoMediaId)
  if (!base || base.kind !== 'video' || base.hasAudio === undefined) {
    return false
  }
  if (!localMediaPath(project, base.id)) {
    return false
  }

  const includeAudio = base.hasAudio && !isBaseAudioMuted(project, plans[0].sponsor)
  for (const plan of plans) {
    if ((base.hasAudio && !isBaseAudioMuted(project, plan.sponsor)) !== includeAudio) {
      return false
    }
    if (!plan.sponsor.plain && plan.sponsor.photoHolds.length > 0) {
      return false
    }
    if (getMediaById(project, plan.sponsor.audio?.mediaId)) {
      return false
    }
  }

  return true
}

function canUseRemotionSegments(
  project: StartSegmentTailProject,
  plans: StartSegmentTailSegmentPlan[],
): boolean {
  if (plans.length === 0) {
    return false
  }
  const config = project.startSegmentTail
  if (getMediaById(project, config.backgroundMusic.mediaId)) {
    return false
  }
  if (getMediaById(project, config.voice.mediaId)) {
    return false
  }
  return !plans.some((plan) =>
    Boolean(getMediaById(project, plan.sponsor.audio?.mediaId)),
  )
}

function concatPath(filePath: string): string {
  return filePath.replace(/\\/g, '/').replace(/'/g, "'\\''")
}

function writeConcatFile(listPath: string, files: string[]): void {
  fs.writeFileSync(
    listPath,
    files.map((file) => `file '${concatPath(file)}'`).join('\n'),
    'utf8',
  )
}

async function execFfmpeg(args: string[]): Promise<void> {
  await execFileAsync(resolveFfmpegPath(), args, { maxBuffer: 8 * 1024 * 1024 })
}

async function isHdrSource(sourcePath: string): Promise<boolean> {
  let output: string
  try {
    const result = await execFileAsync(
      resolveFfmpegPath(),
      ['-hide_banner', '-i', sourcePath],
      { maxBuffer: 8 * 1024 * 1024 },
    )
    output = `${result.stdout}\n${result.stderr}`
  } catch (error) {
    output = (error as { stderr?: string }).stderr ?? ''
  }
  return /arib-std-b67|smpte2084|bt2020/i.test(output)
}

async function renderFfmpegSegment(
  sourcePath: string,
  outputPath: string,
  span: FrameSpan,
  fps: number,
  includeAudio: boolean,
  tonemap: boolean,
  options: RenderOptions,
): Promise<void> {
  const startFrame = Math.max(0, Math.round(span.startFrame))
  const endFrame = Math.max(startFrame + 1, Math.round(span.endFrame))
  const frameCount = endFrame - startFrame
  const startSeconds = startFrame / fps
  const duration = frameCount / fps
  const videoFilter = tonemap
    ? 'zscale=t=linear:npl=100,format=gbrpf32le,' +
      'zscale=p=bt709,tonemap=tonemap=hable:desat=0,' +
      'zscale=t=bt709:m=bt709:r=tv,format=yuv420p,' +
      'scale=trunc(iw/2)*2:trunc(ih/2)*2'
    : 'scale=trunc(iw/2)*2:trunc(ih/2)*2'

  await execFfmpeg([
    '-nostdin',
    '-nostats',
    '-loglevel',
    'error',
    '-y',
    '-ss',
    startSeconds.toFixed(6),
    '-i',
    sourcePath,
    '-t',
    duration.toFixed(6),
    '-vf',
    videoFilter,
    '-r',
    String(fps),
    '-frames:v',
    String(frameCount),
    ...(includeAudio
      ? ['-af', 'apad', '-c:a', 'pcm_s16le', '-ar', '48000', '-ac', '2']
      : ['-an']),
    '-c:v',
    'libx264',
    '-preset',
    options.x264Preset,
    '-crf',
    String(options.crf),
    '-pix_fmt',
    'yuv420p',
    '-movflags',
    '+faststart',
    outputPath,
  ])
}

async function concatToFile(listPath: string, outputPath: string): Promise<void> {
  await execFfmpeg([
    '-nostdin',
    '-nostats',
    '-loglevel',
    'error',
    '-y',
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    listPath,
    '-c',
    'copy',
    '-movflags',
    '+faststart',
    outputPath,
  ])
}

async function finalizeFfmpegOutput(
  inputPath: string,
  outputPath: string,
  includeAudio: boolean,
  options: RenderOptions,
): Promise<void> {
  await execFfmpeg([
    '-nostdin',
    '-nostats',
    '-loglevel',
    'error',
    '-y',
    '-i',
    inputPath,
    '-c:v',
    'copy',
    ...(includeAudio
      ? ['-c:a', 'aac', '-b:a', options.audioBitrate]
      : ['-an']),
    '-movflags',
    '+faststart',
    outputPath,
  ])
}

async function renderProjectToFile(
  serveUrl: string,
  project: Project,
  outputLocation: string,
  onProgress: (progress: number) => void,
  options: RenderProjectOptions = {},
): Promise<void> {
  const { sponsorId, frameRange = null, audioCodec = 'aac' } = options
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
  const renderOptions = getRenderOptions()

  await renderMedia({
    composition,
    serveUrl,
    inputProps,
    codec: 'h264',
    outputLocation,
    frameRange,
    audioCodec,
    ...(audioCodec === 'aac' ? { audioBitrate: renderOptions.audioBitrate } : {}),
    x264Preset: renderOptions.x264Preset,
    crf: renderOptions.crf,
    jpegQuality: renderOptions.jpegQuality,
    concurrency: renderOptions.concurrency,
    offthreadVideoThreads: renderOptions.offthreadVideoThreads,
    imageFormat: 'jpeg',
    pixelFormat: 'yuv420p',
    colorSpace: 'bt709',
    onProgress: ({ progress }) => onProgress(progress),
  })
}

async function renderStartSegmentTailWithFfmpeg(
  project: StartSegmentTailProject,
  plans: StartSegmentTailSegmentPlan[],
  outputDir: string,
  job: RenderJob,
  reportProgress: (progress: number) => void,
  writeProgress: (force?: boolean) => void,
): Promise<RenderOutput[]> {
  const base = getMediaById(project, project.startSegmentTail.baseVideoMediaId)
  const basePath = base ? localMediaPath(project, base.id) : null
  if (!base || !basePath) {
    throw new Error('The base video is not available locally.')
  }

  const includeAudio = base.hasAudio === true && !isBaseAudioMuted(project, plans[0].sponsor)
  const tonemap = await isHdrSource(basePath)
  const options = getRenderOptions()
  const segmentDir = path.join(outputDir, '.segments')
  fs.mkdirSync(segmentDir, { recursive: true })

  const headPath = path.join(segmentDir, 'head.mov')
  const tailPath = path.join(segmentDir, 'tail.mov')

  try {
    await renderFfmpegSegment(
      basePath,
      headPath,
      project.startSegmentTail.head,
      project.fps,
      includeAudio,
      tonemap,
      options,
    )
    reportProgress(0.06)
    await renderFfmpegSegment(
      basePath,
      tailPath,
      project.startSegmentTail.tail,
      project.fps,
      includeAudio,
      tonemap,
      options,
    )
    reportProgress(0.12)

    const outputs: RenderOutput[] = []
    for (let index = 0; index < plans.length; index += 1) {
      const plan = plans[index]
      const startedAt = nowIso()
      const middlePath = path.join(segmentDir, `middle-${index + 1}.mov`)
      const listPath = path.join(segmentDir, `list-${index + 1}.txt`)
      const joinedPath = path.join(segmentDir, `joined-${index + 1}.mov`)
      const outputPath = path.join(outputDir, plan.fileName)

      await renderFfmpegSegment(
        basePath,
        middlePath,
        plan.sponsor.segment,
        project.fps,
        includeAudio,
        tonemap,
        options,
      )
      writeConcatFile(listPath, [headPath, middlePath, tailPath])
      await concatToFile(listPath, joinedPath)
      await finalizeFfmpegOutput(joinedPath, outputPath, includeAudio, options)

      const finishedAt = nowIso()
      outputs.push({
        label: plan.sponsor.name.trim() || `Sponsor ${plan.index + 1}`,
        fileName: plan.fileName,
        url: `/renders/${project.id}/${job.id}/${plan.fileName}`,
        sponsorId: plan.sponsor.id,
        startedAt,
        finishedAt,
      })
      job.outputs = [...outputs]
      reportProgress(0.12 + ((index + 1) / plans.length) * 0.88)
      writeProgress(true)
    }

    return outputs
  } finally {
    fs.rmSync(segmentDir, { recursive: true, force: true })
  }
}

async function renderStartSegmentTailWithSegments(
  serveUrl: string,
  project: StartSegmentTailProject,
  plans: StartSegmentTailSegmentPlan[],
  hydrated: Project,
  outputDir: string,
  job: RenderJob,
  reportProgress: (progress: number) => void,
  writeProgress: (force?: boolean) => void,
): Promise<RenderOutput[]> {
  const segmentDir = path.join(outputDir, '.segments')
  fs.mkdirSync(segmentDir, { recursive: true })
  const variants = new Map<boolean, AudioVariant>()
  const options = getRenderOptions()
  const base = getMediaById(project, project.startSegmentTail.baseVideoMediaId)

  for (const plan of plans) {
    const muted = isBaseAudioMuted(project, plan.sponsor)
    if (!variants.has(muted)) {
      variants.set(muted, {
        plan,
        headPath: path.join(segmentDir, `head-${muted ? 'muted' : 'audio'}.mov`),
        tailPath: path.join(segmentDir, `tail-${muted ? 'muted' : 'audio'}.mov`),
      })
    }
  }

  try {
    const headTailCount = variants.size * 2
    let headTailDone = 0

    for (const variant of variants.values()) {
      const { plan } = variant
      await renderProjectToFile(
        serveUrl,
        hydrated,
        variant.headPath,
        (progress) =>
          reportProgress(((headTailDone + progress) / headTailCount) * 0.18),
        {
          sponsorId: plan.sponsor.id,
          frameRange: [0, plan.headFrames - 1],
          audioCodec: 'pcm-16',
        },
      )
      headTailDone += 1

      const tailStart = plan.headFrames + plan.middleFrames
      await renderProjectToFile(
        serveUrl,
        hydrated,
        variant.tailPath,
        (progress) =>
          reportProgress(((headTailDone + progress) / headTailCount) * 0.18),
        {
          sponsorId: plan.sponsor.id,
          frameRange: [tailStart, tailStart + plan.tailFrames - 1],
          audioCodec: 'pcm-16',
        },
      )
      headTailDone += 1
    }

    const middlePaths: string[] = []
    const startedAtList: string[] = []

    for (let index = 0; index < plans.length; index += 1) {
      const plan = plans[index]
      const middlePath = path.join(segmentDir, `middle-${index + 1}.mov`)
      middlePaths.push(middlePath)
      startedAtList.push(nowIso())
      await renderProjectToFile(
        serveUrl,
        hydrated,
        middlePath,
        (progress) =>
          reportProgress(0.18 + ((index + progress) / plans.length) * 0.77),
        {
          sponsorId: plan.sponsor.id,
          frameRange: [plan.headFrames, plan.headFrames + plan.middleFrames - 1],
          audioCodec: 'pcm-16',
        },
      )
    }

    const outputs: RenderOutput[] = []
    for (let index = 0; index < plans.length; index += 1) {
      const plan = plans[index]
      const variant = variants.get(isBaseAudioMuted(project, plan.sponsor))
      if (!variant) {
        throw new Error('Missing audio variant for the sponsor segment.')
      }
      const listPath = path.join(segmentDir, `list-${index + 1}.txt`)
      const joinedPath = path.join(segmentDir, `joined-${index + 1}.mov`)
      const outputPath = path.join(outputDir, plan.fileName)
      writeConcatFile(listPath, [
        variant.headPath,
        middlePaths[index],
        variant.tailPath,
      ])
      await concatToFile(listPath, joinedPath)
      const includeAudio =
        base?.hasAudio === true && !isBaseAudioMuted(project, plan.sponsor)
      await finalizeFfmpegOutput(joinedPath, outputPath, includeAudio, options)

      const finishedAt = nowIso()
      outputs.push({
        label: plan.sponsor.name.trim() || `Sponsor ${plan.index + 1}`,
        fileName: plan.fileName,
        url: `/renders/${project.id}/${job.id}/${plan.fileName}`,
        sponsorId: plan.sponsor.id,
        startedAt: startedAtList[index],
        finishedAt,
      })
      job.outputs = [...outputs]
      reportProgress(0.95 + ((index + 1) / plans.length) * 0.05)
      writeProgress(true)
    }

    return outputs
  } finally {
    fs.rmSync(segmentDir, { recursive: true, force: true })
  }
}

async function renderStartSegmentTailFull(
  serveUrl: string,
  hydrated: Project,
  project: StartSegmentTailProject,
  plans: StartSegmentTailSegmentPlan[],
  outputDir: string,
  job: RenderJob,
  reportProgress: (progress: number) => void,
  writeProgress: (force?: boolean) => void,
): Promise<RenderOutput[]> {
  const outputs: RenderOutput[] = []

  for (let index = 0; index < plans.length; index += 1) {
    const plan = plans[index]
    const startedAt = nowIso()
    await renderProjectToFile(
      serveUrl,
      hydrated,
      path.join(outputDir, plan.fileName),
      (progress) => reportProgress((index + progress) / plans.length),
      { sponsorId: plan.sponsor.id },
    )
    const finishedAt = nowIso()
    outputs.push({
      label: plan.sponsor.name.trim() || `Sponsor ${plan.index + 1}`,
      fileName: plan.fileName,
      url: `/renders/${project.id}/${job.id}/${plan.fileName}`,
      sponsorId: plan.sponsor.id,
      startedAt,
      finishedAt,
    })
    job.outputs = [...outputs]
    reportProgress((index + 1) / plans.length)
    writeProgress(true)
  }

  return outputs
}

async function renderStartSegmentTailJob(
  serveUrl: string,
  project: StartSegmentTailProject,
  outputDir: string,
  job: RenderJob,
  reportProgress: (progress: number) => void,
  writeProgress: (force?: boolean) => void,
): Promise<RenderOutput[]> {
  const plans = buildStartSegmentTailPlans(project)
  const hydrated = hydrateProjectForRender(project, PUBLIC_BASE_URL, MEDIA_ACCESS_TOKEN)

  const resetAfterFastPathFailure = (error: unknown): void => {
    console.warn(`Fast render failed; falling back to full render: ${errorMessage(error)}`)
    fs.rmSync(outputDir, { recursive: true, force: true })
    fs.mkdirSync(outputDir, { recursive: true })
    job.outputs = []
    job.progress = 0
    writeProgress(true)
  }

  if (canUseFfmpegStartSegmentTail(project, plans)) {
    try {
      return await renderStartSegmentTailWithFfmpeg(
        project,
        plans,
        outputDir,
        job,
        reportProgress,
        writeProgress,
      )
    } catch (error) {
      resetAfterFastPathFailure(error)
    }
  }

  if (canUseRemotionSegments(project, plans)) {
    try {
      return await renderStartSegmentTailWithSegments(
        serveUrl,
        project,
        plans,
        hydrated,
        outputDir,
        job,
        reportProgress,
        writeProgress,
      )
    } catch (error) {
      resetAfterFastPathFailure(error)
    }
  }

  return renderStartSegmentTailFull(
    serveUrl,
    hydrated,
    project,
    plans,
    outputDir,
    job,
    reportProgress,
    writeProgress,
  )
}

export function startRenderJob(project: Project, mode: RenderMode): RenderJob {
  const validation = validateProject(project)
  if (project.kind === 'start-segment-tail') {
    if (mode === 'combined') {
      throw new Error('Start · Segment · Tail projects render individual sponsor videos only.')
    }
    const startSegmentTailValidation = validateStartSegmentTailProject(project, true)
    if (!startSegmentTailValidation.valid) {
      throw new Error(`Project is not valid: ${startSegmentTailValidation.errors.join('; ')}`)
    }
    if (getStartSegmentTailSponsors(project).length === 0) {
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

    if (project.kind === 'start-segment-tail') {
      job.outputs = await renderStartSegmentTailJob(
        serveUrl,
        project,
        outputDir,
        job,
        reportProgress,
        writeProgress,
      )
      job.progress = 1
      writeProgress(true)
    } else if (job.mode === 'combined') {
      const fileName = 'combined.mp4'
      const hydrated = hydrateProjectForRender(project, PUBLIC_BASE_URL, MEDIA_ACCESS_TOKEN)
      const startedAt = nowIso()
      await renderProjectToFile(
        serveUrl,
        hydrated,
        path.join(outputDir, fileName),
        reportProgress,
      )
      const finishedAt = nowIso()
      job.outputs = [
        {
          label: 'Combined video',
          fileName,
          url: `/renders/${project.id}/${job.id}/${fileName}`,
          startedAt,
          finishedAt,
        },
      ]
      job.progress = 1
      writeProgress(true)
    } else {
      const sponsorCount = project.sponsors.length
      const outputs: RenderOutput[] = []
      for (let index = 0; index < sponsorCount; index += 1) {
        const sponsor = project.sponsors[index]
        const derived = buildIndividualProject(project, sponsor.id)
        const hydrated = hydrateProjectForRender(derived, PUBLIC_BASE_URL, MEDIA_ACCESS_TOKEN)
        const fileName = `${index + 1}.mp4`
        const startedAt = nowIso()
        await renderProjectToFile(
          serveUrl,
          hydrated,
          path.join(outputDir, fileName),
          (progress) => reportProgress((index + progress) / sponsorCount),
          { sponsorId: sponsor.id },
        )
        const finishedAt = nowIso()
        outputs.push({
          label: sponsor.sponsorName.trim()
            ? `Sponsor: ${sponsor.sponsorName.trim()}`
            : `Sponsor ${index + 1}`,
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
