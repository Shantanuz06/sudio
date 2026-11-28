import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import multer from 'multer'
import {
  nowIso,
  type MediaAsset,
  type MediaKind,
} from '../shared/project'
import { param } from './http'
import { probeMedia } from './metadata'
import { UPLOAD_DIR } from './paths'

export function detectMediaKind(mimeType: string): MediaKind | null {
  if (mimeType.startsWith('video/')) {
    return 'video'
  }
  if (mimeType.startsWith('audio/')) {
    return 'audio'
  }
  if (mimeType.startsWith('image/')) {
    return 'image'
  }
  return null
}

const storage = multer.diskStorage({
  destination: (req, _file, callback) => {
    const projectId = param(req.params.id)
    if (!projectId) {
      callback(new Error('Missing project id'), UPLOAD_DIR)
      return
    }
    const projectDir = path.join(UPLOAD_DIR, projectId)
    fs.mkdirSync(projectDir, { recursive: true })
    callback(null, projectDir)
  },
  filename: (_req, file, callback) => {
    const extension = path
      .extname(file.originalname)
      .toLowerCase()
      .replace(/[^.a-z0-9]/g, '')
      .slice(0, 12)
    callback(null, `${randomUUID()}${extension}`)
  },
})

export const mediaUpload = multer({
  storage,
  limits: {
    fileSize: 1024 * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => {
    if (detectMediaKind(file.mimetype)) {
      callback(null, true)
      return
    }
    callback(new Error('Unsupported file type. Upload video, audio or image files.'))
  },
})

export async function createMediaAsset(
  projectId: string,
  file: Express.Multer.File,
): Promise<MediaAsset> {
  const kind = detectMediaKind(file.mimetype)
  if (!kind) {
    throw new Error('Unsupported file type')
  }

  let metadata: Awaited<ReturnType<typeof probeMedia>> = {}
  if (kind === 'video' || kind === 'audio') {
    metadata = await probeMedia(file.path)
    if (metadata.durationInSeconds === undefined) {
      fs.rmSync(file.path, { force: true })
      throw new Error(`Could not read the duration of "${file.originalname}".`)
    }
  }

  return {
    id: randomUUID(),
    kind,
    fileName: file.originalname,
    url: `/uploads/${projectId}/${file.filename}`,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    durationInSeconds: metadata.durationInSeconds,
    width: metadata.width,
    height: metadata.height,
    hasAudio: metadata.hasAudio,
    createdAt: nowIso(),
  }
}
