import { randomUUID } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import multer from 'multer'
import {
  nowIso,
  type MediaAsset,
  type MediaKind,
  type Project,
} from '../shared/project'
import { param } from './http'
import { probeMedia } from './metadata'
import { COMMON_MEDIA_DIR, COMMON_MEDIA_NAMESPACE, UPLOAD_DIR } from './paths'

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

const projectStorage = multer.diskStorage({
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

const commonStorage = multer.diskStorage({
  destination: (_req, _file, callback) => {
    fs.mkdirSync(COMMON_MEDIA_DIR, { recursive: true })
    callback(null, COMMON_MEDIA_DIR)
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

const uploadOptions = {
  limits: {
    fileSize: 1024 * 1024 * 1024,
  },
  fileFilter: (
    _req: Express.Request,
    file: Express.Multer.File,
    callback: multer.FileFilterCallback,
  ) => {
    if (detectMediaKind(file.mimetype)) {
      callback(null, true)
      return
    }
    callback(new Error('Unsupported file type. Upload video, audio or image files.'))
  },
}

export const mediaUpload = multer({ ...uploadOptions, storage: projectStorage })

export const commonMediaUpload = multer({ ...uploadOptions, storage: commonStorage })

export async function createMediaAsset(
  namespace: string,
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
    url: `/uploads/${namespace}/${file.filename}`,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    durationInSeconds: metadata.durationInSeconds,
    width: metadata.width,
    height: metadata.height,
    hasAudio: metadata.hasAudio,
    createdAt: nowIso(),
  }
}

export function createCommonMediaAsset(file: Express.Multer.File): Promise<MediaAsset> {
  return createMediaAsset(COMMON_MEDIA_NAMESPACE, file)
}

export function attachCommonMediaToProject(
  project: Project,
  common: MediaAsset,
): { asset: MediaAsset; project: Project } {
  let url = common.url
  if (common.url.startsWith(`/uploads/${COMMON_MEDIA_NAMESPACE}/`)) {
    const storedName = path.basename(common.url)
    const extension = path.extname(storedName)
    const projectDir = path.join(UPLOAD_DIR, project.id)
    fs.mkdirSync(projectDir, { recursive: true })
    const fileName = `${randomUUID()}${extension}`
    fs.copyFileSync(
      path.join(COMMON_MEDIA_DIR, storedName),
      path.join(projectDir, fileName),
    )
    url = `/uploads/${project.id}/${fileName}`
  }
  const asset: MediaAsset = {
    ...common,
    id: randomUUID(),
    url,
    createdAt: nowIso(),
  }
  return {
    asset,
    project: { ...project, media: [...project.media, asset] },
  }
}
