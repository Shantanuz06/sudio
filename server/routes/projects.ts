import fs from 'node:fs'
import path from 'node:path'
import { Router } from 'express'
import type { Project } from '../../shared/project'
import { validateProject } from '../../shared/project'
import { getStartSegmentTailIssues } from '../../shared/start-segment-tail'
import { FORMAT_META, createProjectFromFormat } from '../../shared/formats'
import { param } from '../http'
import { RENDER_DIR, UPLOAD_DIR } from '../paths'
import { RenderBusyError, startRenderJob } from '../render'
import {
  deleteProject,
  getAppSettings,
  getCommonMedia,
  getProject,
  listJobsByProject,
  listProjects,
  saveProject,
} from '../store'
import {
  attachCommonMediaToProject,
  createMediaAsset,
  mediaUpload,
} from '../upload'

const router = Router()

router.get('/', (_req, res) => {
  res.json(listProjects())
})

router.post('/', (req, res) => {
  const body = req.body as { name?: unknown; formatId?: unknown }
  const name = typeof body.name === 'string' ? body.name.trim() : ''
  const requestedFormatId = typeof body.formatId === 'string' ? body.formatId : ''
  const formatId = requestedFormatId === 'deepdaan' ? 'start-segment-tail' : requestedFormatId

  if (!name) {
    res.status(400).json({ error: 'Project name is required.' })
    return
  }
  if (!FORMAT_META.some((format) => format.id === formatId)) {
    res.status(400).json({ error: 'Choose a valid event format.' })
    return
  }

  const created = createProjectFromFormat(name, formatId)
  let projectToSave: Project = created
  if (created.kind === 'start-segment-tail') {
    const defaultLogoId = getAppSettings().defaultLogoMediaId
    const commonLogo = defaultLogoId ? getCommonMedia(defaultLogoId) : undefined
    if (commonLogo?.kind === 'image') {
      try {
        const attached = attachCommonMediaToProject(created, commonLogo)
        if (attached.project.kind === 'start-segment-tail') {
          projectToSave = {
            ...attached.project,
            startSegmentTail: {
              ...attached.project.startSegmentTail,
              logoMediaId: attached.asset.id,
            },
          }
        }
      } catch (error) {
        console.warn(
          `Could not copy the default logo into the new project: ${
            error instanceof Error ? error.message : String(error)
          }`,
        )
      }
    }
  }
  const project = saveProject(projectToSave)
  res.status(201).json(project)
})

router.get('/:id/renders', (req, res) => {
  const project = getProject(param(req.params.id))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  res.json(listJobsByProject(project.id))
})

router.post('/:id/render', (req, res) => {
  const project = getProject(param(req.params.id))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const mode = (req.body as { mode?: unknown }).mode
  if (mode !== 'combined' && mode !== 'individual') {
    res.status(400).json({ error: 'Render mode must be "combined" or "individual".' })
    return
  }

  try {
    const job = startRenderJob(project, mode)
    res.status(202).json(job)
  } catch (error) {
    if (error instanceof RenderBusyError) {
      res.status(409).json({ error: error.message })
      return
    }
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Could not start the render.',
    })
  }
})

router.post('/:id/media', mediaUpload.single('file'), async (req, res, next) => {
  try {
    const projectId = param(req.params.id)
    const project = getProject(projectId)
    if (!project) {
      if (req.file) {
        fs.rmSync(req.file.path, { force: true })
      }
      res.status(404).json({ error: 'Project not found.' })
      return
    }
    if (!req.file) {
      res.status(400).json({ error: 'Choose a file to upload.' })
      return
    }

    const asset = await createMediaAsset(projectId, req.file)
    const saved = saveProject({
      ...project,
      media: [...project.media, asset],
    })
    res.status(201).json({ asset, project: saved })
  } catch (error) {
    if (req.file) {
      fs.rmSync(req.file.path, { force: true })
    }
    next(error)
  }
})

router.get('/:id', (req, res) => {
  const project = getProject(param(req.params.id))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  res.json(project)
})

router.put('/:id', (req, res) => {
  const body = req.body as { project?: unknown } | null
  const candidate =
    body && typeof body === 'object' && 'project' in body ? body.project : body
  const project = candidate as Project | null | undefined
  if (!project || typeof project !== 'object' || project.id !== param(req.params.id)) {
    res.status(400).json({ error: 'Project payload does not match the URL.' })
    return
  }

  const validation = validateProject(project)
  const startSegmentTailErrors =
    project.kind === 'start-segment-tail'
      ? getStartSegmentTailIssues(project)
          .filter((issue) => issue.severity === 'fatal')
          .map((issue) => issue.message)
      : []
  if (!validation.valid || startSegmentTailErrors.length > 0) {
    res.status(400).json({
      error: 'Project is not valid.',
      details: [...validation.errors, ...startSegmentTailErrors],
    })
    return
  }

  const saved = saveProject(project)
  res.json(saved)
})

router.delete('/:id', (req, res) => {
  const project = getProject(param(req.params.id))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  deleteProject(project.id)
  fs.rmSync(path.join(UPLOAD_DIR, project.id), { recursive: true, force: true })
  fs.rmSync(path.join(RENDER_DIR, project.id), { recursive: true, force: true })
  res.json({ ok: true })
})

export default router
