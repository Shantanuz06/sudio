import { Router } from 'express'
import { createId, nowIso } from '../../shared/project'
import type { PublishRecord, PublishRequest, PublishResult } from '../../shared/publish'
import { getProject, listJobsByProject, listPublishesByProject, savePublish } from '../store'
import { normalizePhone } from '../../shared/contacts'
import { uploadMedia, sendTemplate, doubleTickDefaults } from '../doubletick'
import { ensureWhatsAppCopy } from '../whatsapp-media'
import { param } from '../http'

const router = Router()

router.get('/:projectId/publishes', (req, res) => {
  const publishes = listPublishesByProject(param(req.params.projectId))
  res.json(publishes)
})

router.post('/:projectId/publish', async (req, res, next) => {
  try {
    const projectId = param(req.params.projectId)
    const body = req.body as PublishRequest
    const messages = body?.messages ?? []
    if (messages.length === 0) {
      res.status(400).json({ error: 'messages array is required.' })
      return
    }
    const project = getProject(projectId)
    if (!project) {
      res.status(404).json({ error: 'Project not found.' })
      return
    }
    if (!doubleTickDefaults.configured) {
      res.status(400).json({ error: 'Set DOUBLETICK_API_KEY in .env before publishing.' })
      return
    }
    const jobs = listJobsByProject(project.id)
    const job =
      (body.jobId ? jobs.find((candidate) => candidate.id === body.jobId) : undefined) ??
      jobs.find((candidate) => candidate.status === 'completed')
    if (!job) {
      res.status(400).json({ error: 'No completed render found for this project.' })
      return
    }
    const results: PublishResult[] = []
    for (const message of messages) {
      const phoneResult = normalizePhone(
        message.to,
        process.env.DEFAULT_COUNTRY_CODE ?? '91',
      )
      if (!phoneResult.phone) {
        results.push({
          fileName: message.fileName,
          to: message.to,
          status: 'FAILED',
          error: phoneResult.error ?? 'Invalid phone number.',
        })
        continue
      }
      const to = phoneResult.phone
      const output = job.outputs.find((candidate) => candidate.fileName === message.fileName)
      let result: PublishResult = {
        fileName: message.fileName,
        to,
        status: 'FAILED',
        error: 'Output not found in the selected render job.',
      }
      if (output) {
        try {
          const copy = await ensureWhatsAppCopy(project.id, job.id, output)
          const uploaded = await uploadMedia(copy.path)
          const sendResult = await sendTemplate({
            to,
            mediaUrl: uploaded.mediaUrl,
            body: message.body,
            from: body.from,
            templateName: body.templateName,
            language: body.language,
          })
          const sent = sendResult.status === 'ENQUEUED' || sendResult.status === 'SENT'
          const record: PublishRecord = {
            id: createId(),
            projectId,
            jobId: job.id,
            fileName: message.fileName,
            to,
            body: message.body,
            templateName: body.templateName ?? doubleTickDefaults.templateName,
            language: body.language ?? doubleTickDefaults.templateLanguage,
            status: sent ? 'sent' : 'failed',
            messageId: sendResult.messageId,
            error: sent ? undefined : sendResult.error,
            mediaUrl: uploaded.mediaUrl,
            createdAt: nowIso(),
            updatedAt: nowIso(),
          }
          savePublish(record)
          result = {
            fileName: message.fileName,
            to,
            status: sent ? 'ENQUEUED' : 'FAILED',
            messageId: sendResult.messageId,
            error: sent ? undefined : sendResult.error,
            whatsappFileSizeBytes: copy.sizeBytes,
          }
        } catch (error) {
          result = {
            fileName: message.fileName,
            to: message.to,
            status: 'FAILED',
            error: error instanceof Error ? error.message : 'Publish failed.',
          }
        }
      }
      results.push(result)
    }
    res.json({ results })
  } catch (error) {
    next(error)
  }
})

export default router