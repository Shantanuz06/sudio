import fs from 'node:fs'
import path from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { RENDER_DIR } from './paths'
import { resolveFfmpegPath } from './whatsapp-media'

const execFileAsync = promisify(execFile)

export const thumbnailPath = (projectId: string, jobId: string, fileName: string): string =>
  path.join(RENDER_DIR, projectId, jobId, 'thumbs', `${fileName}.jpg`)

export const ensureThumbnail = async (
  projectId: string,
  jobId: string,
  fileName: string,
): Promise<string> => {
  const sourcePath = path.join(RENDER_DIR, projectId, jobId, fileName)
  if (!fs.existsSync(sourcePath)) {
    throw new Error('Render output not found.')
  }
  const targetPath = thumbnailPath(projectId, jobId, fileName)
  if (fs.existsSync(targetPath)) {
    return targetPath
  }
  fs.mkdirSync(path.dirname(targetPath), { recursive: true })
  const ffmpegPath = resolveFfmpegPath()
  await execFileAsync(ffmpegPath, [
    '-nostdin',
    '-y',
    '-ss',
    '1',
    '-i',
    sourcePath,
    '-frames:v',
    '1',
    '-vf',
    'scale=320:-2',
    targetPath,
  ])
  return targetPath
}

export const tryEnsureThumbnail = async (
  projectId: string,
  jobId: string,
  fileName: string,
): Promise<void> => {
  try {
    await ensureThumbnail(projectId, jobId, fileName)
  } catch {
    // Thumbnails are best-effort; the list falls back to a video poster.
  }
}
