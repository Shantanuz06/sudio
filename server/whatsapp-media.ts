import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { RENDER_DIR } from './paths'

const execFileAsync = promisify(execFile)

const WHATSAPP_MAX_BYTES = Number(process.env.WHATSAPP_MAX_BYTES ?? 16 * 1024 * 1024)

const composeFfmpegArgs = (
  sourcePath: string,
  outputPath: string,
  scale: string,
  videoBitrate: string,
  audioBitrate: string,
): string[] => [
  '-nostdin',
  '-y',
  '-i',
  sourcePath,
  '-vf',
  `scale=${scale}`,
  '-c:v',
  'libx264',
  '-preset',
  'veryfast',
  '-b:v',
  videoBitrate,
  '-c:a',
  'aac',
  '-b:a',
  audioBitrate,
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
  throw new Error('ffmpeg executable not found. Set FFMPEG_PATH or install ffmpeg.')
}

export const compressWhatsAppFile = async (
  sourcePath: string,
  outputPath: string,
): Promise<{ path: string; sizeBytes: number }> => {
  const ffmpegPath = resolveFfmpegPath()
  const attempts = [
    { scale: '854:-2', videoBitrate: '800k', audioBitrate: '64k' },
    { scale: '640:-2', videoBitrate: '600k', audioBitrate: '48k' },
  ]
  let lastError: Error = new Error('Could not compress WhatsApp media.')
  for (const attempt of attempts) {
    try {
      await execFileAsync(
        ffmpegPath,
        composeFfmpegArgs(sourcePath, outputPath, attempt.scale, attempt.videoBitrate, attempt.audioBitrate),
      )
      const stat = await fs.promises.stat(outputPath)
      if (stat.size <= WHATSAPP_MAX_BYTES) {
        return { path: outputPath, sizeBytes: stat.size }
      }
      lastError = new Error(`WhatsApp media exceeds the ${WHATSAPP_MAX_BYTES} byte limit.`)
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error))
    }
  }
  throw lastError
}

export const ensureWhatsAppCopy = async (
  projectId: string,
  jobId: string,
  output: { fileName: string },
): Promise<{ fileName: string; path: string; sizeBytes: number }> => {
  const sourcePath = path.join(RENDER_DIR, projectId, jobId, output.fileName)
  const whatsappDir = path.join(RENDER_DIR, projectId, jobId, 'whatsapp')
  fs.mkdirSync(whatsappDir, { recursive: true })
  const whatsappPath = path.join(whatsappDir, output.fileName)
  if (!fs.existsSync(whatsappPath)) {
    await compressWhatsAppFile(sourcePath, whatsappPath)
  }
  const stat = await fs.promises.stat(whatsappPath)
  return { fileName: output.fileName, path: whatsappPath, sizeBytes: stat.size }
}