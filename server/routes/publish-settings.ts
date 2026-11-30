import { Router } from 'express'
import type { PublishSettingsInput } from '../../shared/publish-settings'
import { defaultPublishSettings } from '../../shared/publish-settings'
import { getProject, getPublishSettings, savePublishSettings } from '../store'
import { param } from '../http'

const router = Router()

router.get('/:projectId/publish-settings', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  res.json(getPublishSettings(project.id) ?? defaultPublishSettings(project.id))
})

router.put('/:projectId/publish-settings', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const existing = getPublishSettings(project.id) ?? defaultPublishSettings(project.id)
  const body = (req.body ?? {}) as PublishSettingsInput
  const templateName =
    typeof body.templateName === 'string' ? body.templateName.trim() : existing.templateName
  const language = typeof body.language === 'string' ? body.language.trim() : existing.language
  const bodyText = typeof body.body === 'string' ? body.body : existing.body
  if (!templateName) {
    res.status(400).json({ error: 'Template name is required.' })
    return
  }
  if (!language) {
    res.status(400).json({ error: 'Template language is required.' })
    return
  }
  const saved = savePublishSettings({
    projectId: project.id,
    templateName,
    language,
    body: bodyText,
  })
  res.json(saved)
})

export default router
