import fs from 'node:fs'
import path from 'node:path'
import { Router } from 'express'
import {
  deleteCommonMedia,
  getCommonMedia,
  getProject,
  listCommonMedia,
  saveCommonMedia,
  saveProject,
} from '../store'
import { importMediaFromUrl } from '../remote-media'
import { COMMON_MEDIA_DIR } from '../paths'
import { param } from '../http'
import {
  attachCommonMediaToProject,
  commonMediaUpload,
  createCommonMediaAsset,
} from '../upload'

const router = Router()

router.get('/', (_req, res) => {
  res.json(listCommonMedia())
})

router.post('/', commonMediaUpload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'Choose a file to upload.' })
      return
    }
    const asset = await createCommonMediaAsset(req.file)
    res.status(201).json(saveCommonMedia(asset))
  } catch (error) {
    if (req.file) {
      fs.rmSync(req.file.path, { force: true })
    }
    next(error)
  }
})

router.post('/import', async (req, res) => {
  const url = typeof req.body?.url === 'string' ? req.body.url.trim() : ''
  if (!url) {
    res.status(400).json({ error: 'Enter a video link.' })
    return
  }
  req.setTimeout(0)
  res.setTimeout(0)
  try {
    const asset = await importMediaFromUrl('common', url)
    res.status(201).json(saveCommonMedia(asset))
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Could not import that video link.',
    })
  }
})

router.delete('/:id', (req, res) => {
  const asset = deleteCommonMedia(param(req.params.id))
  if (!asset) {
    res.status(404).json({ error: 'Common media not found.' })
    return
  }
  if (asset.url.startsWith('/uploads/common/')) {
    fs.rmSync(path.join(COMMON_MEDIA_DIR, path.basename(asset.url)), { force: true })
  }
  res.json({ ok: true })
})

router.post('/:id/attach', (req, res) => {
  const projectId = typeof req.body?.projectId === 'string' ? req.body.projectId : ''
  const project = getProject(projectId)
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const common = getCommonMedia(param(req.params.id))
  if (!common) {
    res.status(404).json({ error: 'Common media not found.' })
    return
  }
  const attached = attachCommonMediaToProject(project, common)
  const saved = saveProject(attached.project)
  res.status(201).json({ asset: attached.asset, project: saved })
})

export default router
