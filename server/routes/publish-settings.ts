import { Router } from 'express'
import type { PublishSettingsInput } from '../../shared/publish-settings'
import { defaultPublishSettings } from '../../shared/publish-settings'
import {
  getAppSettings,
  getProject,
  getPublishSettings,
  savePublishSettings,
} from '../store'
import { param } from '../http'

const router = Router()

router.get('/:projectId/publish-settings', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const appSettings = getAppSettings()
  const template =
    appSettings.templates.find((item) => item.id === appSettings.defaultTemplateId) ??
    appSettings.templates[0]
  const stored = getPublishSettings(project.id)
  const settings = stored ?? defaultPublishSettings(project.id)
  res.json({
    ...settings,
    templateId: stored?.templateId ?? template?.id,
    templateName: stored?.templateName || template?.name || '',
    language: stored?.language || template?.language || 'en',
    senderId: stored?.senderId ?? appSettings.defaultSenderId,
  })
})

router.put('/:projectId/publish-settings', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const appSettings = getAppSettings()
  const existing =
    getPublishSettings(project.id) ??
    defaultPublishSettings(project.id)
  const body = (req.body ?? {}) as PublishSettingsInput
  const templateId =
    body.templateId === null
      ? undefined
      : typeof body.templateId === 'string'
        ? body.templateId
        : existing.templateId
  const senderId =
    body.senderId === null
      ? undefined
      : typeof body.senderId === 'string'
        ? body.senderId
        : existing.senderId
  const template =
    appSettings.templates.find((item) => item.id === templateId) ??
    appSettings.templates.find((item) => item.id === appSettings.defaultTemplateId) ??
    appSettings.templates[0]
  const sender =
    appSettings.senderNumbers.find((item) => item.id === senderId) ??
    appSettings.senderNumbers.find((item) => item.id === appSettings.defaultSenderId) ??
    appSettings.senderNumbers[0]
  const templateName =
    typeof body.templateName === 'string' && body.templateName.trim()
      ? body.templateName.trim()
      : template?.name ?? existing.templateName
  const language =
    typeof body.language === 'string' && body.language.trim()
      ? body.language.trim()
      : template?.language ?? existing.language
  const bodyText =
    typeof body.body === 'string'
      ? body.body
      : template?.body ?? existing.body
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
    templateId: template?.id,
    senderId: sender?.id,
    templateName,
    language,
    body: bodyText,
  })
  res.json(saved)
})

export default router
