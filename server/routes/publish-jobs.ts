import { Router } from 'express'
import type { PublishJobRequest } from '../../shared/publish-jobs'
import { getProject, getPublishJob, listPublishJobsByProject } from '../store'
import {
  PublishBusyError,
  cancelPublishJob,
  retryFailedPublishJob,
  startPublishJob,
} from '../publish-jobs'
import { param } from '../http'

const router = Router()

router.get('/:projectId/publish-jobs', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  res.json(listPublishJobsByProject(project.id))
})

router.post('/:projectId/publish-jobs', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const body = (req.body ?? {}) as PublishJobRequest
  try {
    const job = startPublishJob(project, body)
    res.status(202).json(job)
  } catch (error) {
    if (error instanceof PublishBusyError) {
      res.status(409).json({ error: error.message })
      return
    }
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Could not start the publish job.',
    })
  }
})

router.get('/:projectId/publish-jobs/:jobId', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const job = getPublishJob(param(req.params.jobId))
  if (!job || job.projectId !== project.id) {
    res.status(404).json({ error: 'Publish job not found.' })
    return
  }
  res.json(job)
})

router.post('/:projectId/publish-jobs/:jobId/retry-failed', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const existing = getPublishJob(param(req.params.jobId))
  if (!existing || existing.projectId !== project.id) {
    res.status(404).json({ error: 'Publish job not found.' })
    return
  }
  try {
    const job = retryFailedPublishJob(existing.id)
    res.json(job)
  } catch (error) {
    if (error instanceof PublishBusyError) {
      res.status(409).json({ error: error.message })
      return
    }
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Could not retry the publish job.',
    })
  }
})

router.post('/:projectId/publish-jobs/:jobId/cancel', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const existing = getPublishJob(param(req.params.jobId))
  if (!existing || existing.projectId !== project.id) {
    res.status(404).json({ error: 'Publish job not found.' })
    return
  }
  const job = cancelPublishJob(existing.id)
  res.json(job)
})

export default router
