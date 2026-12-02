import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import youtubeDl from 'youtube-dl-exec'
import { nowIso, type MediaAsset } from '../shared/project'
import { probeMedia } from './metadata'
import { UPLOAD_DIR } from './paths'
import { resolveFfmpegPath } from './whatsapp-media'

const MAX_IMPORT_BYTES = 1024 * 1024 * 1024

const VIDEO_EXTENSIONS = new Set(['.mp4', '.m4v', '.mov', '.webm', '.mkv', '.avi'])
const INVALID_FILE_NAME_CHARS = new Set('<>:"/\\|?*')
const ANSI_ESCAPE = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g')

const MIME_TYPES: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.m4v': 'video/mp4',
  '.mov': 'video/quicktime',
  '.webm': 'video/webm',
  '.mkv': 'video/x-matroska',
  '.avi': 'video/x-msvideo',
}

const isBlockedHost = (hostname: string): boolean => {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '')
  return (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host.startsWith('127.') ||
    host.startsWith('10.') ||
    host.startsWith('192.168.') ||
    host.startsWith('169.254.') ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host)
  )
}

const validateUrl = (raw: string): URL => {
  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    throw new Error('Enter a valid video link.')
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https links are supported.')
  }
  if (isBlockedHost(parsed.hostname)) {
    throw new Error('Local and private network links are not supported.')
  }
  return parsed
}

const displayName = (title: string | undefined, url: URL, extension: string): string => {
  const cleaned = Array.from(title ?? '')
    .filter((char) => {
      const code = char.codePointAt(0) ?? 0
      return code >= 32 && !INVALID_FILE_NAME_CHARS.has(char)
    })
    .join('')
    .replace(/\.(mp4|m4v|mov|webm|mkv|avi)$/i, '')
    .trim()
    .slice(0, 120)
  const fallback = path.basename(url.pathname).replace(/\.[^.]+$/, '').slice(0, 120)
  return `${cleaned || fallback || 'Imported video'}${extension}`
}

const cleanupImport = (projectDir: string, prefix: string): void => {
  try {
    for (const name of fs.readdirSync(projectDir)) {
      if (name.startsWith(`${prefix}.`)) {
        fs.rmSync(path.join(projectDir, name), { force: true })
      }
    }
  } catch {
    // Best-effort cleanup.
  }
}

const readTitle = (projectDir: string, prefix: string): string | undefined => {
  const infoPath = path.join(projectDir, `${prefix}.info.json`)
  try {
    const info = JSON.parse(fs.readFileSync(infoPath, 'utf8')) as {
      title?: unknown
      fulltitle?: unknown
    }
    if (typeof info.title === 'string' && info.title.trim()) {
      return info.title
    }
    if (typeof info.fulltitle === 'string' && info.fulltitle.trim()) {
      return info.fulltitle
    }
  } catch {
    // The title is optional.
  }
  return undefined
}

const findDownloadedVideo = (projectDir: string, prefix: string): string | undefined => {
  const candidates = fs
    .readdirSync(projectDir)
    .filter((name) => name.startsWith(`${prefix}.`))
    .filter((name) => VIDEO_EXTENSIONS.has(path.extname(name).toLowerCase()))
    .map((name) => path.join(projectDir, name))

  return candidates
    .sort((left, right) => {
      const leftIsMp4 = path.extname(left).toLowerCase() === '.mp4'
      const rightIsMp4 = path.extname(right).toLowerCase() === '.mp4'
      if (leftIsMp4 !== rightIsMp4) {
        return leftIsMp4 ? -1 : 1
      }
      return fs.statSync(right).size - fs.statSync(left).size
    })
    .at(0)
}

export async function importMediaFromUrl(
  projectId: string,
  rawUrl: string,
): Promise<MediaAsset> {
  const url = validateUrl(rawUrl.trim())
  const projectDir = path.join(UPLOAD_DIR, projectId)
  fs.mkdirSync(projectDir, { recursive: true })

  const prefix = randomUUID()
  const outputTemplate = path.join(projectDir, `${prefix}.%(ext)s`)
  const ffmpegPath = resolveFfmpegPath()

  try {
    await youtubeDl(url.toString(), {
      noWarnings: true,
      noPlaylist: true,
      noProgress: true,
      playlistItems: '1',
      socketTimeout: 30,
      retries: 3,
      fragmentRetries: 3,
      maxFilesize: '1G',
      format:
        'bv*[vcodec^=avc1][height<=1920]+ba[ext=m4a]/b[ext=mp4][height<=1920]/bv*[height<=1920]+ba/b',
      mergeOutputFormat: 'mp4',
      remuxVideo: 'mp4',
      ...(path.isAbsolute(ffmpegPath) ? { ffmpegLocation: path.dirname(ffmpegPath) } : {}),
      writeInfoJson: true,
      noWriteThumbnail: true,
      noWriteSubs: true,
      noWriteAutoSubs: true,
      output: outputTemplate,
    })

    const videoPath = findDownloadedVideo(projectDir, prefix)
    if (!videoPath) {
      throw new Error('The link did not contain a downloadable video.')
    }

    const stat = await fs.promises.stat(videoPath)
    if (stat.size > MAX_IMPORT_BYTES) {
      throw new Error('The downloaded video is larger than the 1 GB import limit.')
    }

    const metadata = await probeMedia(videoPath)
    if (
      metadata.width === undefined ||
      metadata.height === undefined ||
      metadata.durationInSeconds === undefined
    ) {
      throw new Error('The link did not contain a usable video.')
    }

    const extension = path.extname(videoPath).toLowerCase()
    const fileName = displayName(readTitle(projectDir, prefix), url, extension)
    const storedFileName = path.basename(videoPath)

    for (const name of fs.readdirSync(projectDir)) {
      if (name.startsWith(`${prefix}.`) && name !== storedFileName) {
        fs.rmSync(path.join(projectDir, name), { force: true })
      }
    }

    return {
      id: prefix,
      kind: 'video',
      fileName,
      url: `/uploads/${projectId}/${storedFileName}`,
      mimeType: MIME_TYPES[extension] ?? 'video/mp4',
      sizeBytes: stat.size,
      durationInSeconds: metadata.durationInSeconds,
      width: metadata.width,
      height: metadata.height,
      hasAudio: metadata.hasAudio,
      createdAt: nowIso(),
    }
  } catch (error) {
    cleanupImport(projectDir, prefix)
    const details =
      error && typeof error === 'object'
        ? (error as { stderr?: unknown; stdout?: unknown })
        : undefined
    const stderr = typeof details?.stderr === 'string' ? details.stderr : ''
    const stdout = typeof details?.stdout === 'string' ? details.stdout : ''
    const message = error instanceof Error ? error.message : String(error)
    const cleaned = (stderr || stdout || message)
      .replace(ANSI_ESCAPE, '')
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(-2)
      .join(' ')
    throw new Error(cleaned || 'Could not import that video link.', { cause: error })
  }
}
