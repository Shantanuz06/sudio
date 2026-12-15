import { createId, nowIso, type Project } from '../shared/project'
import type { RenderJob, RenderOutput } from '../shared/jobs'
import type { Contact } from '../shared/contacts'
import { normalizeContactName } from '../shared/contacts'
import type { PublishJob, PublishJobItem, PublishJobRequest } from '../shared/publish-jobs'
import type { PublishRecord } from '../shared/publish'
import {
  getAppSettings,
  getJob,
  getPublishJob,
  getPublishSettings,
  listContactsByProject,
  listJobsByProject,
  saveContacts,
  savePublish,
  savePublishJob,
} from './store'
import { ensureWhatsAppCopy } from './whatsapp-media'
import { doubleTickDefaults, sendTemplate, uploadMedia } from './doubletick'

const CONCURRENCY = 2
const MAX_ATTEMPTS = 3

const activeJobs = new Set<string>()
const cancelledJobs = new Set<string>()

export class PublishBusyError extends Error {
  constructor() {
    super('Another publish job is already running. Wait for it to finish and try again.')
    this.name = 'PublishBusyError'
  }
}

const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))

const errorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : String(error)

const matchOutput = (contact: Contact, outputs: RenderOutput[]): RenderOutput | undefined => {
  const exact = contact.fileName
    ? outputs.find((output) => output.fileName === contact.fileName)
    : undefined
  if (exact) {
    return exact
  }
  const key = contact.matchKey || normalizeContactName(contact.name)
  return (
    outputs.find((output) => normalizeContactName(output.label) === key) ??
    outputs.find(
      (output) => normalizeContactName(output.fileName.replace(/\.[^.]+$/, '')) === key,
    )
  )
}

const recomputeCounts = (job: PublishJob): void => {
  job.sent = job.items.filter((item) => item.status === 'sent').length
  job.failed = job.items.filter((item) => item.status === 'failed').length
  job.skipped = job.items.filter((item) => item.status === 'skipped').length
}

const buildItems = (
  contacts: Contact[],
  outputs: RenderOutput[],
  defaultBody: string,
  now: string,
): PublishJobItem[] =>
  contacts.map((contact) => {
    const output = matchOutput(contact, outputs)
    return {
      id: createId(),
      contactId: contact.id,
      contactName: contact.name,
      fileName: output?.fileName ?? '',
      label: output?.label ?? contact.name,
      to: contact.phone,
      body: contact.body ?? defaultBody,
      status: output ? 'pending' : 'skipped',
      attempts: 0,
      error: output ? undefined : 'No rendered video matches this contact.',
      updatedAt: now,
    }
  })

export function startPublishJob(project: Project, request: PublishJobRequest): PublishJob {
  let renderJob: RenderJob | undefined
  if (request.renderJobId) {
    const candidate = getJob(request.renderJobId)
    if (candidate && candidate.projectId === project.id) {
      renderJob = candidate
    }
  }
  if (!renderJob) {
    renderJob = listJobsByProject(project.id).find((job) => job.status === 'completed')
  }
  if (!renderJob || renderJob.status !== 'completed') {
    throw new Error('No completed render found for this project.')
  }
  if (renderJob.outputs.length === 0) {
    throw new Error('The selected render has no output videos.')
  }

  const contacts = listContactsByProject(project.id).filter(
    (contact) => !request.contactIds || request.contactIds.includes(contact.id),
  )
  if (contacts.length === 0) {
    throw new Error('No contacts to publish to. Import or add contacts first.')
  }
  if (!doubleTickDefaults.configured) {
    throw new Error('Set DOUBLETICK_API_KEY in .env before publishing.')
  }
  if (activeJobs.size > 0) {
    throw new PublishBusyError()
  }

  const now = nowIso()
  const defaultBody = request.body ?? ''
  const appSettings = getAppSettings()
  const projectSettings = getPublishSettings(project.id)
  const senderId = request.senderId ?? projectSettings?.senderId
  const sender =
    appSettings.senderNumbers.find((item) => item.id === senderId) ??
    appSettings.senderNumbers.find((item) => item.id === appSettings.defaultSenderId) ??
    appSettings.senderNumbers[0]
  const from = request.from || sender?.phone || doubleTickDefaults.from
  const items = buildItems(contacts, renderJob.outputs, defaultBody, now)
  const job: PublishJob = {
    id: createId(),
    projectId: project.id,
    renderJobId: renderJob.id,
    status: 'queued',
    templateName: request.templateName || doubleTickDefaults.templateName,
    language: request.language || doubleTickDefaults.templateLanguage,
    from,
    senderId: sender?.id,
    body: defaultBody,
    total: items.length,
    sent: 0,
    failed: 0,
    skipped: 0,
    items,
    createdAt: now,
    updatedAt: now,
  }
  recomputeCounts(job)
  savePublishJob(job)
  runJob(job, renderJob)
  return job
}

function runJob(job: PublishJob, renderJob: RenderJob): void {
  activeJobs.add(job.id)
  void execute(job, renderJob).finally(() => {
    activeJobs.delete(job.id)
    cancelledJobs.delete(job.id)
  })
}

async function execute(job: PublishJob, renderJob: RenderJob): Promise<void> {
  job.status = 'running'
  savePublishJob(job)

  const uploads = new Map<string, { mediaUrl: string; expiresAt: number }>()
  const contactsById = new Map(
    listContactsByProject(job.projectId).map((contact) => [contact.id, contact]),
  )
  const contactUpdates = new Map<string, Contact>()
  let lastSave = 0
  const persist = (force = false): void => {
    const now = Date.now()
    if (force || now - lastSave > 700) {
      lastSave = now
      savePublishJob(job)
    }
  }

  const queue = job.items.filter((item) => item.status === 'pending')
  let cursor = 0

  const worker = async (): Promise<void> => {
    while (cursor < queue.length) {
      const item = queue[cursor]
      cursor += 1
      if (cancelledJobs.has(job.id)) {
        return
      }
      await processItem(job, renderJob, item, uploads, contactsById, contactUpdates)
      recomputeCounts(job)
      persist()
    }
  }

  try {
    const workers = Array.from({ length: Math.min(CONCURRENCY, queue.length) }, () => worker())
    await Promise.all(workers)
    recomputeCounts(job)
    job.status = cancelledJobs.has(job.id)
      ? 'cancelled'
      : job.failed > 0
        ? 'failed'
        : 'completed'
    persist(true)
  } catch (error) {
    job.status = 'failed'
    job.error = errorMessage(error)
    persist(true)
  } finally {
    if (contactUpdates.size > 0) {
      saveContacts([...contactUpdates.values()])
    }
  }
}

async function processItem(
  job: PublishJob,
  renderJob: RenderJob,
  item: PublishJobItem,
  uploads: Map<string, { mediaUrl: string; expiresAt: number }>,
  contactsById: Map<string, Contact>,
  contactUpdates: Map<string, Contact>,
): Promise<void> {
  if (!item.fileName) {
    return
  }
  const output = renderJob.outputs.find((candidate) => candidate.fileName === item.fileName)
  if (!output) {
    item.status = 'failed'
    item.error = 'Render output is missing.'
    item.updatedAt = nowIso()
    return
  }

  item.status = 'sending'
  item.updatedAt = nowIso()

  let lastError: string | undefined
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    if (cancelledJobs.has(job.id)) {
      item.status = 'pending'
      item.updatedAt = nowIso()
      return
    }
    item.attempts = attempt
    try {
      const cacheKey = `${job.renderJobId}:${output.fileName}`
      let mediaUrl = uploads.get(cacheKey)?.mediaUrl
      if (!mediaUrl) {
        const copy = await ensureWhatsAppCopy(job.projectId, job.renderJobId, output)
        const uploaded = await uploadMedia(copy.path)
        mediaUrl = uploaded.mediaUrl
        uploads.set(cacheKey, {
          mediaUrl,
          expiresAt: Date.now() + uploaded.expiresIn * 1000,
        })
      }

      const result = await sendTemplate({
        to: item.to,
        from: job.from,
        mediaUrl,
        body: item.body,
        templateName: job.templateName,
        language: job.language,
      })
      const sent = result.status === 'ENQUEUED' || result.status === 'SENT'
      if (!sent) {
        throw new Error(result.error ?? `DoubleTick returned ${result.status}.`)
      }

      item.status = 'sent'
      item.messageId = result.messageId
      item.error = undefined
      item.updatedAt = nowIso()
      recordPublish(job, output, item, contactsById, contactUpdates)
      return
    } catch (error) {
      lastError = errorMessage(error)
      if (attempt < MAX_ATTEMPTS) {
        await sleep(attempt * 800)
      }
    }
  }

  item.status = 'failed'
  item.error = lastError ?? 'Publish failed.'
  item.updatedAt = nowIso()
  recordPublish(job, output, item, contactsById, contactUpdates)
}

function recordPublish(
  job: PublishJob,
  output: RenderOutput,
  item: PublishJobItem,
  contactsById: Map<string, Contact>,
  contactUpdates: Map<string, Contact>,
): void {
  const sent = item.status === 'sent'
  const record: PublishRecord = {
    id: createId(),
    projectId: job.projectId,
    jobId: job.renderJobId,
    fileName: output.fileName,
    to: item.to,
    body: item.body,
    templateName: job.templateName,
    language: job.language,
    status: sent ? 'sent' : 'failed',
    messageId: item.messageId,
    error: item.error,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }
  savePublish(record)

  if (item.contactId) {
    const base = contactsById.get(item.contactId)
    contactUpdates.set(item.contactId, {
      id: item.contactId,
      projectId: job.projectId,
      name: base?.name ?? item.contactName ?? '',
      phone: base?.phone ?? item.to,
      body: base?.body,
      matchKey: base?.matchKey ?? normalizeContactName(item.contactName ?? ''),
      fileName: base?.fileName ?? output.fileName,
      status: sent ? 'sent' : 'failed',
      messageId: item.messageId,
      error: item.error,
      createdAt: base?.createdAt ?? nowIso(),
      updatedAt: nowIso(),
    })
  }
}

export function cancelPublishJob(jobId: string): PublishJob | undefined {
  const job = getPublishJob(jobId)
  if (!job) {
    return undefined
  }
  if (job.status === 'queued' || job.status === 'running') {
    cancelledJobs.add(jobId)
  }
  return job
}

export function retryFailedPublishJob(jobId: string): PublishJob | undefined {
  const job = getPublishJob(jobId)
  if (!job) {
    return undefined
  }
  if (activeJobs.has(jobId)) {
    throw new PublishBusyError()
  }
  const renderJob = getJob(job.renderJobId)
  if (!renderJob) {
    throw new Error('The render job for this publish no longer exists.')
  }
  const now = nowIso()
  for (const item of job.items) {
    if (item.status === 'failed') {
      item.status = 'pending'
      item.attempts = 0
      item.error = undefined
      item.updatedAt = now
    }
  }
  recomputeCounts(job)
  job.status = 'queued'
  job.error = undefined
  savePublishJob(job)
  runJob(job, renderJob)
  return job
}

export const isPublishJobActive = (jobId: string): boolean => activeJobs.has(jobId)
