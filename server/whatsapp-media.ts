import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { probeMedia, type ProbedMedia } from './metadata'
import { RENDER_DIR } from './paths'
import { getJob, saveJob } from './store'

const execFileAsync = promisify(execFile)

const DEFAULT_WHATSAPP_MAX_BYTES = 16 * 1024 * 1024
const configuredMaxBytes = Number(process.env.WHATSAPP_MAX_BYTES)
const WHATSAPP_MAX_BYTES =
  Number.isFinite(configuredMaxBytes) && configuredMaxBytes > 0
    ? configuredMaxBytes
    : DEFAULT_WHATSAPP_MAX_BYTES
const AUDIO_BITRATE_KBPS = 64
const MAX_VIDEO_BITRATE_KBPS = 2500
const MIN_VIDEO_BITRATE_KBPS = 80
const MAX_ATTEMPTS = 5

const roundEven = (value: number): number => Math.max(2, Math.floor(value / 2) * 2)

const scaleFilter = (maxWidth: number): string =>
  `scale='trunc(min(${maxWidth},iw)/2)*2':-2`

const composeFfmpegArgs = (
  sourcePath: string,
  outputPath: string,
  maxWidth: number,
  videoBitrateKbps: number,
  audioBitrateKbps: number,
): string[] => [
  '-nostdin',
  '-nostats',
  '-loglevel',
  'error',
  '-y',
  '-i',
  sourcePath,
  '-vf',
  scaleFilter(maxWidth),
  '-c:v',
  'libx264',
  '-preset',
  'veryfast',
  '-pix_fmt',
  'yuv420p',
  '-b:v',
  `${videoBitrateKbps}k`,
  '-maxrate',
  `${Math.round(videoBitrateKbps * 1.2)}k`,
  '-bufsize',
  `${Math.round(videoBitrateKbps * 2)}k`,
  ...(audioBitrateKbps > 0
    ? ['-c:a', 'aac', '-b:a', `${audioBitrateKbps}k`]
    : ['-an']),
  '-movflags',
  '+faststart',
  outputPath,
]

export const resolveFfmpegPath = (): string => {
  const candidates = [
    process.env.FFMPEG_PATH ?? '',
    path.join(process.cwd(), 'node_modules', '@remotion', 'compositor-win32-x64-msvc', 'ffmpeg.exe'),
    'ffmpeg',
  ]
  for (const candidate of candidates) {
    if (candidate && fs.existsSync(candidate)) {
      return candidate
    }
  }
  return 'ffmpeg'
}

const initialVideoBitrate = (
  durationInSeconds: number | undefined,
  hasAudio: boolean,
): number => {
  if (!durationInSeconds || durationInSeconds <= 0) {
    return 800
  }
  const audioKbps = hasAudio ? AUDIO_BITRATE_KBPS : 0
  const totalKbps = Math.floor(
    (WHATSAPP_MAX_BYTES * 8 * 0.9) / durationInSeconds / 1000,
  )
  return Math.min(
    MAX_VIDEO_BITRATE_KBPS,
    Math.max(MIN_VIDEO_BITRATE_KBPS, totalKbps - audioKbps),
  )
}

export const compressWhatsAppFile = async (
  sourcePath: string,
  outputPath: string,
): Promise<{ path: string; sizeBytes: number }> => {
  const ffmpegPath = resolveFfmpegPath()
  const metadata: ProbedMedia | undefined = await probeMedia(sourcePath).catch(
    () => undefined,
  )
  const hasAudio = metadata?.hasAudio !== false
  const audioBitrateKbps = hasAudio ? AUDIO_BITRATE_KBPS : 0

  let maxWidth = 854
  let videoBitrateKbps = initialVideoBitrate(metadata?.durationInSeconds, hasAudio)
  let lastError: Error = new Error(
    `Could not compress the video below ${Math.round(WHATSAPP_MAX_BYTES / (1024 * 1024))} MB.`,
  )

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      await execFileAsync(
        ffmpegPath,
        composeFfmpegArgs(
          sourcePath,
          outputPath,
          maxWidth,
          videoBitrateKbps,
          audioBitrateKbps,
        ),
        { maxBuffer: 4 * 1024 * 1024 },
      )
      const stat = await fs.promises.stat(outputPath)
      if (stat.size <= WHATSAPP_MAX_BYTES) {
        return { path: outputPath, sizeBytes: stat.size }
      }

      const ratio = WHATSAPP_MAX_BYTES / stat.size
      videoBitrateKbps = Math.max(
        MIN_VIDEO_BITRATE_KBPS,
        Math.floor(videoBitrateKbps * ratio * 0.9),
      )
      maxWidth = Math.max(240, roundEven(maxWidth * 0.8))
      lastError = new Error(
        `The video is still ${(stat.size / (1024 * 1024)).toFixed(1)} MB after compression.`,
      )
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
    }
  }

  fs.rmSync(outputPath, { force: true })
  throw new Error(
    `Could not compress the video below ${Math.round(WHATSAPP_MAX_BYTES / (1024 * 1024))} MB. ${lastError.message}`,
    { cause: lastError },
  )
}

const replaceFile = async (sourcePath: string, targetPath: string): Promise<void> => {
  try {
    await fs.promises.rename(sourcePath, targetPath)
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code
    if (code !== 'EEXIST' && code !== 'EPERM' && code !== 'ENOTEMPTY') {
      throw error
    }
    await fs.promises.rm(targetPath, { force: true })
    await fs.promises.rename(sourcePath, targetPath)
  }
}

const updateOutputSize = (
  projectId: string,
  jobId: string,
  fileName: string,
  sizeBytes: number,
): void => {
  try {
    const job = getJob(jobId)
    if (!job || job.projectId !== projectId) {
      return
    }
    const output = job.outputs.find((item) => item.fileName === fileName)
    if (!output || output.sizeBytes === sizeBytes) {
      return
    }
    output.sizeBytes = sizeBytes
    saveJob(job)
  } catch {
    // Size metadata is best-effort; the compressed file is already in place.
  }
}

export const ensureWhatsAppCopy = async (
  projectId: string,
  jobId: string,
  output: { fileName: string },
): Promise<{ fileName: string; path: string; sizeBytes: number; compressed: boolean }> => {
  const jobDir = path.join(RENDER_DIR, projectId, jobId)
  const sourcePath = path.join(jobDir, output.fileName)
  const sourceStat = await fs.promises.stat(sourcePath)
  if (sourceStat.size <= WHATSAPP_MAX_BYTES) {
    return {
      fileName: output.fileName,
      path: sourcePath,
      sizeBytes: sourceStat.size,
      compressed: false,
    }
  }

  const legacyPath = path.join(jobDir, 'whatsapp', output.fileName)
  if (fs.existsSync(legacyPath)) {
    const stat = await fs.promises.stat(legacyPath)
    if (stat.size <= WHATSAPP_MAX_BYTES) {
      await replaceFile(legacyPath, sourcePath)
      updateOutputSize(projectId, jobId, output.fileName, stat.size)
      return {
        fileName: output.fileName,
        path: sourcePath,
        sizeBytes: stat.size,
        compressed: true,
      }
    }
    fs.rmSync(legacyPath, { force: true })
  }

  const parsed = path.parse(sourcePath)
  const tempPath = path.join(
    parsed.dir,
    `${parsed.name}.compressing-${Date.now()}${parsed.ext}`,
  )
  try {
    const compressed = await compressWhatsAppFile(sourcePath, tempPath)
    await replaceFile(tempPath, sourcePath)
    updateOutputSize(projectId, jobId, output.fileName, compressed.sizeBytes)
    return {
      fileName: output.fileName,
      path: sourcePath,
      sizeBytes: compressed.sizeBytes,
      compressed: true,
    }
  } catch (error) {
    fs.rmSync(tempPath, { force: true })
    throw error
  }
}
