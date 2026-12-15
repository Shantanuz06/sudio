import { useEffect, useRef, useState } from 'react'
import type React from 'react'
import { api } from '../app/api'
import { goTo } from '../app/useHashRoute'
import type { PublishRecord, PublishResult } from '../../shared/publish'
import type { Project } from '../../shared/project'
import type { RenderJob, RenderOutput } from '../../shared/jobs'
import type { Contact, ContactImportPreview, ContactImportResult } from '../../shared/contacts'
import { normalizeContactName, normalizePhone } from '../../shared/contacts'
import type { PublishJob } from '../../shared/publish-jobs'
import {
  DEFAULT_TEMPLATE_LANGUAGE,
  DEFAULT_TEMPLATE_NAME,
  defaultPublishSettings,
  type PublishSettings,
} from '../../shared/publish-settings'
import {
  emptyAppSettings,
  type PublicAppSettings,
} from '../../shared/settings'

type SortKey = 'name' | 'duration' | 'size' | 'status' | 'date'

interface Draft {
  to: string
  body: string
}

type DraftState = 'empty' | 'invalid' | 'unsaved' | 'saved'

interface CompressedVideo {
  sizeBytes?: number
  url?: string
  compressed?: boolean
  error?: string
}

interface PublisherData {
  project: Project | null
  jobs: RenderJob[]
  publishes: PublishRecord[]
  contacts: Contact[]
  publishJobs: PublishJob[]
  settings: PublishSettings
  appSettings: PublicAppSettings
}

const fetchPublisherData = async (projectId: string): Promise<PublisherData> => {
  const [project, jobs, publishes, contacts, publishJobs, settings, appSettings] =
    await Promise.all([
      api.getProject(projectId).catch(() => null),
      api.listJobs(projectId).catch(() => []),
      api.listPublishes(projectId).catch(() => []),
      api.listContacts(projectId).catch(() => []),
      api.listPublishJobs(projectId).catch(() => []),
      api.getPublishSettings(projectId).catch(() => defaultPublishSettings(projectId)),
      api.getSettings().catch(() => emptyAppSettings()),
    ])
  return { project, jobs, publishes, contacts, publishJobs, settings, appSettings }
}

const formatDate = (iso: string): string => {
  const date = new Date(iso)
  return Number.isNaN(date.getTime()) ? iso : date.toLocaleString()
}

const formatHms = (ms: number): string => {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (value: number): string => String(value).padStart(2, '0')
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`
}

const formatBytes = (bytes?: number): string => {
  if (!bytes || bytes <= 0) {
    return '—'
  }
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let index = 0
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024
    index += 1
  }
  return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

const outputDurationMs = (output: RenderOutput): number => {
  if (!output.startedAt || !output.finishedAt) {
    return 0
  }
  const start = new Date(output.startedAt).getTime()
  const end = new Date(output.finishedAt).getTime()
  if (Number.isNaN(start) || Number.isNaN(end)) {
    return 0
  }
  return Math.max(0, end - start)
}

const thumbnailUrl = (jobId: string, fileName: string): string =>
  `/api/renders/${encodeURIComponent(jobId)}/thumb/${encodeURIComponent(fileName)}`

const statusLabel = (status?: PublishRecord['status']): string => {
  if (status === 'sent') return 'Sent'
  if (status === 'failed') return 'Failed'
  return 'Not sent'
}

export const PublisherPage: React.FC<{ projectId: string }> = ({ projectId }) => {
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [jobs, setJobs] = useState<RenderJob[]>([])
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null)
  const [publishes, setPublishes] = useState<PublishRecord[]>([])
  const [contacts, setContacts] = useState<Contact[]>([])
  const [publishJobs, setPublishJobs] = useState<PublishJob[]>([])
  const [activeJobId, setActiveJobId] = useState<string | null>(null)
  const [activeJob, setActiveJob] = useState<PublishJob | null>(null)
  const [pollNonce, setPollNonce] = useState(0)
  const [sortKey, setSortKey] = useState<SortKey>('name')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [search, setSearch] = useState('')
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null)
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [sendResults, setSendResults] = useState<Record<string, PublishResult>>({})
  const [sendingFile, setSendingFile] = useState<string | null>(null)
  const [sendingAll, setSendingAll] = useState(false)
  const [compressedVideos, setCompressedVideos] = useState<Record<string, CompressedVideo>>({})
  const [compressing, setCompressing] = useState(false)
  const [compressingFile, setCompressingFile] = useState<string | null>(null)
  const [compressProgress, setCompressProgress] = useState({ done: 0, total: 0 })
  const [savingFile, setSavingFile] = useState<string | null>(null)
  const [savingNumbers, setSavingNumbers] = useState(false)
  const [appSettings, setAppSettings] = useState<PublicAppSettings>(emptyAppSettings)
  const [templateId, setTemplateId] = useState('')
  const [senderId, setSenderId] = useState('')
  const [templateName, setTemplateName] = useState(DEFAULT_TEMPLATE_NAME)
  const [language, setLanguage] = useState(DEFAULT_TEMPLATE_LANGUAGE)
  const [body, setBody] = useState('')
  const [settingsSaving, setSettingsSaving] = useState(false)
  const [settingsSaved, setSettingsSaved] = useState(true)
  const [importPreview, setImportPreview] = useState<ContactImportPreview | null>(null)
  const [pendingImportFile, setPendingImportFile] = useState<File | null>(null)
  const [importing, setImporting] = useState(false)
  const [newContactName, setNewContactName] = useState('')
  const [newContactPhone, setNewContactPhone] = useState('')
  const [newContactBody, setNewContactBody] = useState('')
  const [addingContact, setAddingContact] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const compressRunRef = useRef(0)
  const draftsRef = useRef<Record<string, Draft>>({})
  const draftSaveTimersRef = useRef<Record<string, ReturnType<typeof setTimeout>>>({})

  useEffect(() => {
    let cancelled = false
    const run = async (): Promise<void> => {
      const data = await fetchPublisherData(projectId)
      if (cancelled) {
        return
      }
      setProject(data.project)
      setJobs(data.jobs)
      setPublishes(data.publishes)
      setContacts(data.contacts)
      setPublishJobs(data.publishJobs)
      setAppSettings(data.appSettings)
      const globalTemplate =
        data.appSettings.templates.find((item) => item.id === data.appSettings.defaultTemplateId) ??
        data.appSettings.templates[0]
      const template =
        data.appSettings.templates.find((item) => item.id === data.settings.templateId) ??
        globalTemplate
      const sender =
        data.appSettings.senderNumbers.find((item) => item.id === data.settings.senderId) ??
        data.appSettings.senderNumbers.find(
          (item) => item.id === data.appSettings.defaultSenderId,
        ) ??
        data.appSettings.senderNumbers[0]
      setTemplateId(template?.id ?? '')
      setSenderId(sender?.id ?? '')
      setTemplateName(data.settings.templateName || template?.name || DEFAULT_TEMPLATE_NAME)
      setLanguage(data.settings.language || template?.language || DEFAULT_TEMPLATE_LANGUAGE)
      setBody(data.settings.body)
      setSettingsSaved(true)
      const completed = data.jobs.filter((job) => job.status === 'completed')
      setSelectedJobId(completed.length > 0 ? completed[0].id : null)
      const latest = data.publishJobs[0]
      if (latest && (latest.status === 'running' || latest.status === 'queued')) {
        setActiveJob(latest)
        setActiveJobId(latest.id)
      }
      setError(null)
      setLoading(false)
    }
    void run()
    return () => {
      cancelled = true
    }
  }, [projectId])

  useEffect(() => {
    draftsRef.current = drafts
  }, [drafts])

  useEffect(() => {
    const timers = draftSaveTimersRef.current
    return () => {
      for (const timer of Object.values(timers)) {
        clearTimeout(timer)
      }
    }
  }, [])

  useEffect(() => {
    if (!activeJobId) {
      return
    }
    let cancelled = false
    let timer: ReturnType<typeof setInterval> | null = null
    const poll = async (): Promise<void> => {
      try {
        const job = await api.getPublishJob(projectId, activeJobId)
        if (cancelled) {
          return
        }
        setActiveJob(job)
        setPublishJobs((current) => {
          const others = current.filter((item) => item.id !== job.id)
          return [job, ...others]
        })
        if (job.status === 'completed' || job.status === 'failed' || job.status === 'cancelled') {
          if (timer) {
            clearInterval(timer)
            timer = null
          }
          const data = await fetchPublisherData(projectId)
          if (!cancelled) {
            setContacts(data.contacts)
            setPublishes(data.publishes)
            setJobs(data.jobs)
            setPublishJobs(data.publishJobs)
          }
        }
      } catch {
        // Ignore transient polling errors.
      }
    }
    void poll()
    timer = setInterval(() => {
      void poll()
    }, 1500)
    return () => {
      cancelled = true
      if (timer) {
        clearInterval(timer)
      }
    }
  }, [activeJobId, projectId, pollNonce])

  const reload = async (): Promise<void> => {
    const data = await fetchPublisherData(projectId)
    setProject(data.project)
    setJobs(data.jobs)
    setPublishes(data.publishes)
    setContacts(data.contacts)
    setPublishJobs(data.publishJobs)
  }

  const completedJobs = jobs.filter((job) => job.status === 'completed')
  const selectedJob =
    completedJobs.find((job) => job.id === selectedJobId) ?? completedJobs[0] ?? null
  const outputs = selectedJob?.outputs ?? []
  const selectedSender =
    appSettings.senderNumbers.find((item) => item.id === senderId) ??
    appSettings.senderNumbers.find((item) => item.id === appSettings.defaultSenderId) ??
    appSettings.senderNumbers[0]

  useEffect(() => {
    compressRunRef.current += 1
    setCompressedVideos({})
    setCompressing(false)
    setCompressingFile(null)
    setCompressProgress({ done: 0, total: 0 })
    setSendResults({})
  }, [selectedJob?.id])

  const latestByFile: Record<string, PublishRecord> = {}
  for (const record of publishes) {
    if (selectedJob && record.jobId !== selectedJob.id) {
      continue
    }
    const existing = latestByFile[record.fileName]
    if (!existing || record.createdAt > existing.createdAt) {
      latestByFile[record.fileName] = record
    }
  }

  const query = search.trim().toLowerCase()
  const direction = sortDir === 'asc' ? 1 : -1
  const visibleOutputs = [...outputs]
    .filter(
      (output) =>
        !query ||
        output.label.toLowerCase().includes(query) ||
        output.fileName.toLowerCase().includes(query),
    )
    .sort((a, b) => {
      switch (sortKey) {
        case 'duration':
          return (outputDurationMs(a) - outputDurationMs(b)) * direction
        case 'size':
          return ((a.sizeBytes ?? 0) - (b.sizeBytes ?? 0)) * direction
        case 'status':
          return (
            statusLabel(latestByFile[a.fileName]?.status).localeCompare(
              statusLabel(latestByFile[b.fileName]?.status),
            ) * direction
          )
        case 'date':
          return (a.finishedAt ?? '').localeCompare(b.finishedAt ?? '') * direction
        case 'name':
        default:
          return a.label.localeCompare(b.label) * direction
      }
    })

  const selectedOutput =
    outputs.find((output) => output.fileName === selectedFileName) ?? outputs[0] ?? null

  const matchedOutputFor = (contact: Contact): RenderOutput | undefined => {
    if (contact.fileName) {
      const exact = outputs.find((output) => output.fileName === contact.fileName)
      if (exact) {
        return exact
      }
    }
    const key = contact.matchKey || normalizeContactName(contact.name)
    return (
      outputs.find((output) => normalizeContactName(output.label) === key) ??
      outputs.find(
        (output) => normalizeContactName(output.fileName.replace(/\.[^.]+$/, '')) === key,
      )
    )
  }

  const contactForOutput = (output: RenderOutput): Contact | undefined => {
    const exact = contacts
      .filter((contact) => contact.fileName === output.fileName)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]
    if (exact) {
      return exact
    }
    const labelKey = normalizeContactName(output.label)
    const fileKey = normalizeContactName(output.fileName.replace(/\.[^.]+$/, ''))
    return contacts.find(
      (contact) =>
        contact.matchKey === labelKey ||
        contact.matchKey === fileKey ||
        normalizeContactName(contact.name) === labelKey ||
        normalizeContactName(contact.name) === fileKey,
    )
  }

  const draftState = (output: RenderOutput): DraftState => {
    const draft = drafts[output.fileName]
    const raw = (draft?.to ?? '').trim()
    if (!raw) {
      return 'empty'
    }
    const normalized = normalizePhone(raw)
    if (!normalized.phone) {
      return 'invalid'
    }
    const contact = contactForOutput(output)
    if (!contact || contact.phone !== normalized.phone) {
      return 'unsaved'
    }
    const draftBody = draft?.body?.trim() ?? ''
    const contactBody = contact.body?.trim() ?? ''
    return draftBody && draftBody !== contactBody ? 'unsaved' : 'saved'
  }

  const draftStates = new Map(outputs.map((output) => [output.fileName, draftState(output)]))
  const matchedContacts = contacts.filter((contact) => matchedOutputFor(contact))
  const unmatchedContacts = contacts.length - matchedContacts.length
  const manualCount = outputs.filter(
    (output) => (drafts[output.fileName]?.to ?? '').trim() !== '',
  ).length
  const unsavedCount = outputs.filter(
    (output) => draftStates.get(output.fileName) === 'unsaved',
  ).length
  const invalidCount = outputs.filter(
    (output) => draftStates.get(output.fileName) === 'invalid',
  ).length

  const scheduleAutoSave = (output: RenderOutput, draft: Draft): void => {
    const fileName = output.fileName
    const pending = draftSaveTimersRef.current[fileName]
    if (pending) {
      clearTimeout(pending)
      delete draftSaveTimersRef.current[fileName]
    }
    const phone = normalizePhone(draft.to).phone
    if (!phone) {
      return
    }
    const existing = contactForOutput(output)
    const bodyText = draft.body.trim()
    if (existing && existing.phone === phone && (existing.body?.trim() ?? '') === bodyText) {
      return
    }
    draftSaveTimersRef.current[fileName] = setTimeout(() => {
      delete draftSaveTimersRef.current[fileName]
      void saveOutputNumber(output, draft, { silent: true })
    }, 700)
  }

  const updateDraft = (output: RenderOutput, patch: Partial<Draft>): void => {
    const fileName = output.fileName
    const next = { ...(draftsRef.current[fileName] ?? { to: '', body: '' }), ...patch }
    draftsRef.current = { ...draftsRef.current, [fileName]: next }
    setDrafts((current) => ({ ...current, [fileName]: next }))
    scheduleAutoSave(output, next)
  }

  const refreshPublishes = async (): Promise<void> => {
    const updated = await api.listPublishes(projectId)
    setPublishes(updated)
  }

  const sendOutput = async (output: RenderOutput): Promise<void> => {
    if (!project || !selectedJob) {
      return
    }
    const draft = draftsRef.current[output.fileName] ?? { to: '', body: '' }
    if (!draft.to.trim()) {
      setError('Enter a mobile number first.')
      return
    }
    const state = draftState(output)
    if (state === 'invalid') {
      setError('Enter a valid mobile number.')
      return
    }
    if (state === 'unsaved') {
      const saved = await saveOutputNumber(output, draft)
      if (!saved) {
        return
      }
    }
    setSendingFile(output.fileName)
    setError(null)
    try {
      const response = await api.publish(project.id, {
        jobId: selectedJob.id,
        templateName: templateName || undefined,
        from: selectedSender?.phone,
        language: language || undefined,
        messages: [{ fileName: output.fileName, to: draft.to, body: draft.body || body }],
      })
      const result = response.results[0]
      if (result) {
        setSendResults((current) => ({ ...current, [output.fileName]: result }))
        const whatsappSize = result.whatsappFileSizeBytes
        if (whatsappSize !== undefined) {
          setJobs((current) =>
            current.map((job) =>
              job.id === selectedJob.id
                ? {
                    ...job,
                    outputs: job.outputs.map((item) =>
                      item.fileName === output.fileName
                        ? { ...item, sizeBytes: whatsappSize }
                        : item,
                    ),
                  }
                : job,
            ),
          )
        }
      }
      await refreshPublishes()
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Could not send the video.')
    } finally {
      setSendingFile(null)
    }
  }

  const mergeSavedContacts = (saved: Contact[]): void => {
    setContacts((current) => {
      const map = new Map(current.map((contact) => [contact.id, contact]))
      for (const contact of saved) {
        map.set(contact.id, contact)
      }
      return [...map.values()].sort((a, b) => a.name.localeCompare(b.name))
    })
  }

  const sendSaved = async (): Promise<void> => {
    if (!project || !selectedJob) {
      return
    }
    if (matchedContacts.length === 0) {
      setError('No saved numbers match a rendered video yet. Save or import numbers first.')
      return
    }
    if (
      matchedContacts.length > 1 &&
      !window.confirm(
        `Send ${matchedContacts.length} saved videos now? Already-sent numbers are included.`,
      )
    ) {
      return
    }
    setSendingAll(true)
    setError(null)
    setNotice(null)
    try {
      const job = await api.startPublishJob(project.id, {
        renderJobId: selectedJob.id,
        templateName: templateName || undefined,
        senderId: selectedSender?.id,
        from: selectedSender?.phone,
        language: language || undefined,
        body: body || undefined,
        contactIds: matchedContacts.map((contact) => contact.id),
      })
      setActiveJob(job)
      setActiveJobId(job.id)
      setPollNonce((value) => value + 1)
      setNotice(
        `Started sending to ${matchedContacts.length} saved number${
          matchedContacts.length === 1 ? '' : 's'
        }.`,
      )
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Could not start publishing.')
    } finally {
      setSendingAll(false)
    }
  }

  const compressVideos = async (): Promise<void> => {
    if (!selectedJob || outputs.length === 0) {
      return
    }
    const runId = compressRunRef.current + 1
    compressRunRef.current = runId
    setCompressing(true)
    setCompressingFile(null)
    setCompressProgress({ done: 0, total: outputs.length })
    setError(null)
    setNotice(null)
    let compressedCount = 0
    let failedCount = 0
    for (let index = 0; index < outputs.length; index += 1) {
      const output = outputs[index]
      setCompressingFile(output.fileName)
      setCompressProgress({ done: index, total: outputs.length })
      try {
        const response = await api.compressRenders(selectedJob.id, [output.fileName])
        if (compressRunRef.current !== runId) {
          return
        }
        const result = response.results[0]
        if (!result || result.error) {
          failedCount += 1
          setCompressedVideos((current) => ({
            ...current,
            [output.fileName]: { error: result?.error ?? 'Could not compress the video.' },
          }))
          continue
        }
        if (result.compressed) {
          compressedCount += 1
        }
        const compressedSize = result.sizeBytes
        setCompressedVideos((current) => ({
          ...current,
          [output.fileName]: {
            sizeBytes: result.sizeBytes,
            url: result.url,
            compressed: result.compressed,
          },
        }))
        if (compressedSize !== undefined) {
          setJobs((current) =>
            current.map((job) =>
              job.id === selectedJob.id
                ? {
                    ...job,
                    outputs: job.outputs.map((item) =>
                      item.fileName === output.fileName
                        ? { ...item, sizeBytes: compressedSize }
                        : item,
                    ),
                  }
                : job,
            ),
          )
        }
      } catch (compressError) {
        if (compressRunRef.current !== runId) {
          return
        }
        failedCount += 1
        setCompressedVideos((current) => ({
          ...current,
          [output.fileName]: {
            error:
              compressError instanceof Error
                ? compressError.message
                : 'Could not compress the video.',
          },
        }))
      }
    }
    if (compressRunRef.current !== runId) {
      return
    }
    setCompressingFile(null)
    setCompressing(false)
    setCompressProgress({ done: outputs.length, total: outputs.length })
    if (failedCount > 0) {
      setError(
        `Compressed ${outputs.length - failedCount} of ${outputs.length} video${
          outputs.length === 1 ? '' : 's'
        }. ${failedCount} failed.`,
      )
    } else if (compressedCount > 0) {
      setNotice(
        `Replaced ${compressedCount} video${compressedCount === 1 ? '' : 's'} with compressed WhatsApp copies.`,
      )
    } else {
      setNotice('All videos are already under 16 MB.')
    }
  }

  const saveNumbers = async (): Promise<void> => {
    if (!project || !selectedJob) {
      return
    }
    for (const [fileName, timer] of Object.entries(draftSaveTimersRef.current)) {
      clearTimeout(timer)
      delete draftSaveTimersRef.current[fileName]
    }
    const manual = outputs
      .map((output) => {
        if (draftState(output) !== 'unsaved') {
          return null
        }
        const draft = drafts[output.fileName]
        const phone = draft?.to?.trim() ?? ''
        if (!phone) {
          return null
        }
        return {
          name: output.label,
          phone,
          body: draft?.body?.trim() || undefined,
          fileName: output.fileName,
        }
      })
      .filter(
        (item): item is {
          name: string
          phone: string
          body: string | undefined
          fileName: string
        } => item !== null,
      )
    if (manual.length === 0) {
      setError('Enter at least one mobile number to save.')
      return
    }
    setSavingNumbers(true)
    setError(null)
    setNotice(null)
    try {
      const saved = await api.bulkUpsertContacts(project.id, manual)
      if (saved.contacts.length === 0) {
        setError('No valid mobile numbers to save. Check the numbers and try again.')
        return
      }
      mergeSavedContacts(saved.contacts)
      setNotice(
        `Saved ${saved.contacts.length} number${saved.contacts.length === 1 ? '' : 's'}` +
          (saved.skipped > 0 ? `, skipped ${saved.skipped}` : '') +
          '. Use "Send saved" when you are ready.',
      )
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save the numbers.')
    } finally {
      setSavingNumbers(false)
    }
  }

  const saveOutputNumber = async (
    output: RenderOutput,
    draftOverride?: Draft,
    options?: { silent?: boolean },
  ): Promise<boolean> => {
    if (!project) {
      return false
    }
    const pending = draftSaveTimersRef.current[output.fileName]
    if (pending) {
      clearTimeout(pending)
      delete draftSaveTimersRef.current[output.fileName]
    }
    const draft =
      draftOverride ?? draftsRef.current[output.fileName] ?? { to: '', body: '' }
    const phone = draft.to.trim()
    if (!phone) {
      setError('Enter a mobile number first.')
      return false
    }
    if (!normalizePhone(phone).phone) {
      setError('That mobile number is not valid. Check the number and try again.')
      return false
    }
    setSavingFile(output.fileName)
    setError(null)
    setNotice(null)
    try {
      const result = await api.bulkUpsertContacts(project.id, [
        {
          name: output.label,
          phone,
          body: draft.body.trim() || undefined,
          fileName: output.fileName,
        },
      ])
      if (result.contacts.length === 0) {
        setError('That mobile number is not valid. Check the number and try again.')
        return false
      }
      mergeSavedContacts(result.contacts)
      if (!options?.silent) {
        setNotice(`Saved ${output.label} (${result.contacts[0].phone}).`)
      }
      return true
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Could not save the number.')
      return false
    } finally {
      setSavingFile(null)
    }
  }

  const saveSettings = async (): Promise<void> => {
    setSettingsSaving(true)
    setError(null)
    try {
      const saved = await api.savePublishSettings(projectId, {
        templateId: templateId || null,
        senderId: senderId || null,
        templateName,
        language,
        body,
      })
      setTemplateId(saved.templateId ?? '')
      setSenderId(saved.senderId ?? '')
      setTemplateName(saved.templateName)
      setLanguage(saved.language)
      setBody(saved.body)
      setSettingsSaved(true)
      setNotice('Publish settings saved for this project.')
    } catch (settingsError) {
      setError(
        settingsError instanceof Error ? settingsError.message : 'Could not save publish settings.',
      )
    } finally {
      setSettingsSaving(false)
    }
  }

  const downloadTemplate = (): void => {
    const url = `/api/projects/${encodeURIComponent(projectId)}/contacts/template${
      selectedJob ? `?jobId=${encodeURIComponent(selectedJob.id)}` : ''
    }`
    const link = document.createElement('a')
    link.href = url
    link.download = 'contacts-template.xlsx'
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  const retryFailed = async (): Promise<void> => {
    if (!activeJob) {
      return
    }
    try {
      const job = await api.retryFailedPublish(projectId, activeJob.id)
      setActiveJob(job)
      setActiveJobId(job.id)
      setPollNonce((value) => value + 1)
    } catch (retryError) {
      setError(retryError instanceof Error ? retryError.message : 'Could not retry failed sends.')
    }
  }

  const cancelJob = async (): Promise<void> => {
    if (!activeJob) {
      return
    }
    try {
      const job = await api.cancelPublishJob(projectId, activeJob.id)
      setActiveJob(job)
    } catch (cancelError) {
      setError(cancelError instanceof Error ? cancelError.message : 'Could not cancel the job.')
    }
  }

  const handleFileSelected = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) {
      return
    }
    setPendingImportFile(file)
    setImportPreview(null)
    setError(null)
    setNotice(null)
    setImporting(true)
    try {
      const preview = await api.previewContactImport(projectId, file, selectedJob?.id)
      setImportPreview(preview)
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : 'Could not read the file.')
      setPendingImportFile(null)
    } finally {
      setImporting(false)
    }
  }

  const confirmImport = async (): Promise<void> => {
    if (!pendingImportFile) {
      return
    }
    setImporting(true)
    setError(null)
    try {
      const result: ContactImportResult = await api.importContacts(
        projectId,
        pendingImportFile,
        selectedJob?.id,
      )
      setImportPreview(null)
      setPendingImportFile(null)
      setNotice(
        `Imported ${result.imported} contact${result.imported === 1 ? '' : 's'}` +
          (result.skipped > 0 ? `, skipped ${result.skipped}.` : '.'),
      )
      await reload()
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : 'Could not import contacts.')
    } finally {
      setImporting(false)
    }
  }

  const cancelImport = (): void => {
    setImportPreview(null)
    setPendingImportFile(null)
  }

  const addContact = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault()
    if (!newContactName.trim() || !newContactPhone.trim()) {
      setError('Enter a name and phone number to save.')
      return
    }
    setAddingContact(true)
    setError(null)
    try {
      await api.addContact(projectId, {
        name: newContactName.trim(),
        phone: newContactPhone.trim(),
        body: newContactBody.trim() || undefined,
      })
      setNewContactName('')
      setNewContactPhone('')
      setNewContactBody('')
      await reload()
    } catch (addError) {
      setError(addError instanceof Error ? addError.message : 'Could not save the number.')
    } finally {
      setAddingContact(false)
    }
  }

  const removeContact = async (contact: Contact): Promise<void> => {
    setError(null)
    try {
      await api.deleteContact(projectId, contact.id)
      setContacts((current) => current.filter((item) => item.id !== contact.id))
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : 'Could not remove the saved number.')
    }
  }

  const clearContacts = async (): Promise<void> => {
    if (!window.confirm('Remove all saved numbers for this project?')) {
      return
    }
    try {
      await api.clearContacts(projectId)
      setContacts([])
    } catch (clearError) {
      setError(clearError instanceof Error ? clearError.message : 'Could not clear saved numbers.')
    }
  }

  const toggleSort = (key: SortKey): void => {
    if (sortKey === key) {
      setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('asc')
    }
  }

  if (loading) {
    return (
      <div className="center-state">
        <p>Loading publisher...</p>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="center-state">
        <p>{error ?? 'Project not found.'}</p>
        <button className="btn" onClick={() => goTo('/')}>
          Back to projects
        </button>
      </div>
    )
  }

  const jobRunning =
    activeJob?.status === 'queued' || activeJob?.status === 'running'
  const jobDone = activeJob ? activeJob.sent + activeJob.failed + activeJob.skipped : 0
  const jobProgress = activeJob && activeJob.total > 0 ? jobDone / activeJob.total : 0
  const selectedDraft = selectedOutput
    ? (drafts[selectedOutput.fileName] ?? { to: '', body: '' })
    : { to: '', body: '' }
  const selectedDraftState = selectedOutput
    ? (draftStates.get(selectedOutput.fileName) ?? 'empty')
    : 'empty'
  const selectedSavedContact = selectedOutput ? contactForOutput(selectedOutput) : undefined

  return (
    <div className="editor publisher">
      <header className="editor-header">
        <button className="btn ghost" onClick={() => goTo('/')}>
          ← Projects
        </button>
        <div className="editor-title">
          <h2>{project.name}</h2>
          <span className="format-chip">{project.kind === 'start-segment-tail' ? 'Start · Segment · Tail' : 'Custom Event'}</span>
        </div>
        <div className="header-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xlsm,.csv"
            className="hidden-input"
            onChange={(event) => void handleFileSelected(event)}
          />
          <button
            className="btn ghost"
            onClick={() => fileInputRef.current?.click()}
            disabled={importing}
          >
            {importing ? 'Reading…' : 'Import Excel/CSV'}
          </button>
          <button className="btn ghost" onClick={downloadTemplate} disabled={!project}>
            Download template
          </button>
        </div>
      </header>

      {error ? <div className="editor-alert">{error}</div> : null}
      {notice ? <div className="editor-note">{notice}</div> : null}

      <div className="editor-body">
        <div className="editor-left">
          <div className="publish-action-wrap">
            <div className="publish-action-bar">
              <div className="publish-summary">
                <span>
                  <strong>{manualCount}</strong> entered
                </span>
                <span className="summary-divider" />
                <span>
                  <strong>{contacts.length}</strong> saved
                </span>
                <span className="summary-divider" />
                <span>
                  <strong>{matchedContacts.length}</strong> matched
                </span>
                {unsavedCount > 0 ? (
                  <>
                    <span className="summary-divider" />
                    <span className="summary-warn">{unsavedCount} unsaved</span>
                  </>
                ) : null}
                {invalidCount > 0 ? (
                  <>
                    <span className="summary-divider" />
                    <span className="summary-invalid">{invalidCount} invalid</span>
                  </>
                ) : null}
              </div>
              <div className="publish-action-buttons">
                <button
                  type="button"
                  className="btn small"
                  disabled={savingNumbers || jobRunning || unsavedCount === 0 || !selectedJob}
                  onClick={() => void saveNumbers()}
                  title="Save entered numbers without sending"
                >
                  {savingNumbers ? 'Saving…' : `Save numbers (${unsavedCount})`}
                </button>
                <button
                  type="button"
                  className="btn small primary"
                  disabled={sendingAll || jobRunning || matchedContacts.length === 0 || !selectedJob}
                  onClick={() => void sendSaved()}
                  title="Send to every saved number matched to this render"
                >
                  {sendingAll ? 'Starting…' : `Send saved (${matchedContacts.length})`}
                </button>
              </div>
            </div>
            <p className="publish-hint">
              Valid numbers save automatically. Excel/CSV rows match rendered videos in order;
              the name column is optional. "Send saved" starts a background job for every saved
              number matched to this render.
            </p>
          </div>
          <section className="card">
            <div className="card-header publisher-card-header">
              <div>
                <h3 className="card-title">Rendered videos</h3>
                <p className="card-subtitle">
                  {outputs.length} video{outputs.length === 1 ? '' : 's'} in this render.
                </p>
              </div>
              <div className="publisher-toolbar">
                <input
                  className="publisher-search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search videos"
                />
                <button
                  type="button"
                  className="btn small"
                  disabled={compressing || !selectedJob || outputs.length === 0}
                  onClick={() => void compressVideos()}
                  title={
                    compressingFile
                      ? `Compressing ${compressingFile}…`
                      : 'Create WhatsApp-ready copies under 16 MB'
                  }
                >
                  {compressing
                    ? `Compressing ${Math.min(
                        compressProgress.done + 1,
                        compressProgress.total,
                      )}/${compressProgress.total}…`
                    : 'Compress videos'}
                </button>
                <select
                  value={selectedJob?.id ?? ''}
                  onChange={(event) => {
                    setSelectedJobId(event.target.value)
                    setSelectedFileName(null)
                  }}
                >
                  {completedJobs.map((job) => (
                    <option key={job.id} value={job.id}>
                      {formatDate(job.createdAt)} · {job.outputs.length} videos
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="card-body">
              {outputs.length === 0 ? (
                <p className="empty small">No rendered videos yet. Render the project first.</p>
              ) : (
                <div className="file-list">
                  <div className="file-row file-head">
                    <span className="file-thumb" />
                    <button type="button" className="file-col sortable" onClick={() => toggleSort('name')}>
                      Name {sortKey === 'name' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                    </button>
                    <button type="button" className="file-col sortable" onClick={() => toggleSort('duration')}>
                      Duration {sortKey === 'duration' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                    </button>
                    <button type="button" className="file-col sortable" onClick={() => toggleSort('size')}>
                      Size {sortKey === 'size' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                    </button>
                    <button type="button" className="file-col sortable" onClick={() => toggleSort('status')}>
                      Status {sortKey === 'status' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                    </button>
                    <button type="button" className="file-col sortable" onClick={() => toggleSort('date')}>
                      Date {sortKey === 'date' ? (sortDir === 'asc' ? '▲' : '▼') : ''}
                    </button>
                    <span className="file-col file-send-col">Number · save / send</span>
                  </div>
                  {visibleOutputs.map((output) => {
                    const draft = drafts[output.fileName] ?? { to: '', body: '' }
                    const last = latestByFile[output.fileName]
                    const result = sendResults[output.fileName]
                    const isSending = sendingFile === output.fileName
                    const isSaving = savingFile === output.fileName
                    const state = draftStates.get(output.fileName) ?? 'empty'
                    const savedContact = contactForOutput(output)
                    const compressed = compressedVideos[output.fileName]
                    return (
                      <div
                        key={output.fileName}
                        className={`file-row${selectedOutput?.fileName === output.fileName ? ' selected' : ''}`}
                        onClick={() => setSelectedFileName(output.fileName)}
                      >
                        <span className="file-thumb">
                          {selectedJob ? (
                            <img
                              src={thumbnailUrl(selectedJob.id, output.fileName)}
                              alt=""
                              loading="lazy"
                            />
                          ) : null}
                        </span>
                        <span className="file-col file-name">
                          <strong>{output.label}</strong>
                          <small>{output.fileName}</small>
                        </span>
                        <span className="file-col">{formatHms(outputDurationMs(output))}</span>
                        <span className="file-col file-size-col">
                          <span>{formatBytes(output.sizeBytes)}</span>
                          {compressed?.error ? (
                            <small className="file-compress-error">{compressed.error}</small>
                          ) : compressed?.compressed ? (
                            <small className="file-compress-meta">
                              Compressed
                              <a
                                href={compressed.url ?? output.url}
                                download
                                onClick={(event) => event.stopPropagation()}
                              >
                                Download
                              </a>
                            </small>
                          ) : compressed ? (
                            <small className="file-compress-meta">Already under 16 MB</small>
                          ) : null}
                        </span>
                        <span className="file-col">
                          <span className={`status-pill status-${last?.status ?? 'none'}`}>
                            {statusLabel(last?.status)}
                          </span>
                          {result ? <small className="file-result">{result.status}</small> : null}
                        </span>
                        <span className="file-col">{output.finishedAt ? formatDate(output.finishedAt) : '—'}</span>
                        <span className="file-col file-send-col" onClick={(event) => event.stopPropagation()}>
                          <input
                            value={draft.to}
                            onChange={(event) => updateDraft(output, { to: event.target.value })}
                            placeholder={state === 'empty' && savedContact ? savedContact.phone : '+91…'}
                            className={state === 'invalid' ? 'invalid' : undefined}
                          />
                          {state === 'saved' || (state === 'empty' && savedContact) ? (
                            <span className="draft-state saved" title="Number saved">
                              Saved
                            </span>
                          ) : state === 'invalid' ? (
                            <span className="draft-state invalid" title="Enter a valid number">
                              Invalid
                            </span>
                          ) : state === 'unsaved' ? (
                            <button
                              type="button"
                              className="btn small ghost"
                              disabled={isSaving || isSending}
                              onClick={() => void saveOutputNumber(output)}
                              title="Save this number and body without sending"
                            >
                              {isSaving ? '…' : 'Save'}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            className="btn small primary"
                            disabled={isSending || isSaving || !draft.to}
                            onClick={() => void sendOutput(output)}
                            title="Send this video now to the number above"
                          >
                            {isSending ? '…' : 'Send'}
                          </button>
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Contacts</h3>
                <p className="card-subtitle">
                  {contacts.length} saved · {matchedContacts.length} matched ·{' '}
                  {unmatchedContacts} unmatched
                </p>
              </div>
              <div className="card-header-actions">
                <button
                  className="btn small danger"
                  onClick={() => void clearContacts()}
                  disabled={contacts.length === 0}
                >
                  Clear
                </button>
              </div>
            </div>
            <div className="card-body">
              <form className="contact-add-form" onSubmit={(event) => void addContact(event)}>
                <input
                  value={newContactName}
                  onChange={(event) => setNewContactName(event.target.value)}
                  placeholder="Sponsor / video name"
                />
                <input
                  value={newContactPhone}
                  onChange={(event) => setNewContactPhone(event.target.value)}
                  placeholder="+91…"
                />
                <input
                  value={newContactBody}
                  onChange={(event) => setNewContactBody(event.target.value)}
                  placeholder="Body (optional)"
                />
                <button type="submit" className="btn small primary" disabled={addingContact}>
                  {addingContact ? 'Saving…' : 'Save'}
                </button>
              </form>

              {contacts.length === 0 ? (
                <p className="empty small">
                  No saved numbers yet. Download the template, fill the phone numbers in row
                  order, then import it. Names are optional.
                </p>
              ) : (
                <div className="contacts-table">
                  <div className="contacts-row contacts-head">
                    <span>Name</span>
                    <span>Phone</span>
                    <span>Video</span>
                    <span>Status</span>
                    <span />
                  </div>
                  {contacts.map((contact) => {
                    const output = matchedOutputFor(contact)
                    return (
                      <div key={contact.id} className="contacts-row">
                        <span className="contact-name">{contact.name}</span>
                        <span>{contact.phone}</span>
                        <span className={output ? '' : 'contact-unmatched'}>
                          {output ? output.label : 'No match'}
                        </span>
                        <span>
                          <span className={`status-pill status-${contact.status === 'pending' ? 'none' : contact.status}`}>
                            {contact.status === 'pending' ? 'Pending' : statusLabel(contact.status)}
                          </span>
                        </span>
                        <span>
                          <button
                            type="button"
                            className="btn small danger"
                            onClick={() => void removeContact(contact)}
                          >
                            Remove
                          </button>
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Publish settings</h3>
                <p className="card-subtitle">
                  Saved per project. Manage templates and sender numbers in Settings.
                </p>
              </div>
              <div className="card-header-actions">
                <span
                  className={`save-status ${
                    settingsSaving ? 'saving' : settingsSaved ? 'saved' : 'dirty'
                  }`}
                >
                  {settingsSaving ? 'Saving…' : settingsSaved ? 'Saved' : 'Unsaved'}
                </span>
                <button
                  className="btn small primary"
                  onClick={() => void saveSettings()}
                  disabled={settingsSaving || settingsSaved}
                >
                  Save
                </button>
              </div>
            </div>
            <div className="card-body">
              <div className="field-grid">
                <label className="field">
                  <span className="field-label">Template</span>
                  <select
                    value={templateId}
                    onChange={(event) => {
                      const nextId = event.target.value
                      const next = appSettings.templates.find((item) => item.id === nextId)
                      setTemplateId(nextId)
                      if (next) {
                        setTemplateName(next.name)
                        setLanguage(next.language)
                        setBody(next.body)
                      }
                      setSettingsSaved(false)
                    }}
                  >
                    {appSettings.templates.length === 0 ? (
                      <option value="">No templates in Settings</option>
                    ) : null}
                    {appSettings.templates.map((template) => (
                      <option key={template.id} value={template.id}>
                        {template.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Sender number</span>
                  <select
                    value={senderId}
                    onChange={(event) => {
                      setSenderId(event.target.value)
                      setSettingsSaved(false)
                    }}
                  >
                    {appSettings.senderNumbers.length === 0 ? (
                      <option value="">No sender numbers in Settings</option>
                    ) : null}
                    {appSettings.senderNumbers.map((sender) => (
                      <option key={sender.id} value={sender.id}>
                        {sender.label} · {sender.phone}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="field">
                  <span className="field-label">Language</span>
                  <input
                    value={language}
                    onChange={(event) => {
                      setLanguage(event.target.value)
                      setSettingsSaved(false)
                    }}
                  />
                </label>
                <label className="field">
                  <span className="field-label">Default body text</span>
                  <input
                    value={body}
                    onChange={(event) => {
                      setBody(event.target.value)
                      setSettingsSaved(false)
                    }}
                    placeholder="Template body placeholder"
                  />
                </label>
              </div>
            </div>
          </section>
        </div>

        <aside className="editor-right">
          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Preview</h3>
                <p className="card-subtitle">
                  {selectedOutput ? selectedOutput.fileName : 'Select a rendered video.'}
                </p>
              </div>
            </div>
            <div className="card-body">
              {selectedOutput ? (
                <>
                  <div className="player-wrap">
                    <video
                      key={selectedOutput.url}
                      className="publish-player"
                      src={selectedOutput.url}
                      controls
                      playsInline
                    />
                  </div>
                  <div className="preview-meta">
                    <span>{selectedOutput.label}</span>
                    <span>Took {formatHms(outputDurationMs(selectedOutput))}</span>
                    <span>{formatBytes(selectedOutput.sizeBytes)}</span>
                  </div>
                  <div className="quick-send">
                    <label className="field">
                      <span className="field-label">Mobile number</span>
                      <input
                        value={selectedDraft.to}
                        onChange={(event) =>
                          updateDraft(selectedOutput, { to: event.target.value })
                        }
                        placeholder={
                          selectedDraftState === 'empty' && selectedSavedContact
                            ? selectedSavedContact.phone
                            : '+91…'
                        }
                        className={selectedDraftState === 'invalid' ? 'invalid' : undefined}
                      />
                    </label>
                    <label className="field">
                      <span className="field-label">Body text</span>
                      <input
                        value={selectedDraft.body}
                        onChange={(event) =>
                          updateDraft(selectedOutput, { body: event.target.value })
                        }
                        placeholder={
                          selectedSavedContact?.body || body || 'Template body placeholder'
                        }
                      />
                    </label>
                    <p className={`draft-hint ${selectedDraftState}`}>
                      {selectedDraftState === 'saved'
                        ? 'Saved. Send now or keep it for later.'
                        : selectedDraftState === 'unsaved'
                          ? 'Changes not saved yet — save to keep them for later.'
                          : selectedDraftState === 'invalid'
                            ? 'Enter a valid mobile number.'
                            : selectedDraftState === 'empty' && selectedSavedContact
                              ? `Saved number ${selectedSavedContact.phone}. Use "Send saved" for all, or enter a new number.`
                              : 'Enter a number to save it or send this video now.'}
                    </p>
                    <div className="quick-send-actions">
                      <button
                        type="button"
                        className="btn"
                        disabled={
                          savingFile === selectedOutput.fileName ||
                          sendingFile === selectedOutput.fileName ||
                          selectedDraftState === 'saved' ||
                          selectedDraftState === 'invalid' ||
                          !selectedDraft.to
                        }
                        onClick={() => void saveOutputNumber(selectedOutput)}
                      >
                        {savingFile === selectedOutput.fileName
                          ? 'Saving…'
                          : selectedDraftState === 'saved' ||
                              (selectedDraftState === 'empty' && selectedSavedContact)
                            ? 'Saved'
                            : 'Save number'}
                      </button>
                      <button
                        type="button"
                        className="btn primary"
                        disabled={
                          sendingFile === selectedOutput.fileName ||
                          savingFile === selectedOutput.fileName ||
                          !selectedDraft.to
                        }
                        onClick={() => void sendOutput(selectedOutput)}
                      >
                        {sendingFile === selectedOutput.fileName ? 'Sending…' : 'Send this video'}
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                <p className="empty small">Render the project to preview videos here.</p>
              )}
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Publish progress</h3>
                <p className="card-subtitle">
                  {activeJob
                    ? `${activeJob.sent}/${activeJob.total} sent · ${activeJob.failed} failed · ${activeJob.skipped} skipped`
                    : 'No publish job yet.'}
                </p>
              </div>
              <div className="card-header-actions">
                {jobRunning ? (
                  <button className="btn small danger" onClick={() => void cancelJob()}>
                    Cancel
                  </button>
                ) : null}
                {activeJob && activeJob.failed > 0 && !jobRunning ? (
                  <button className="btn small" onClick={() => void retryFailed()}>
                    Retry failed
                  </button>
                ) : null}
              </div>
            </div>
            <div className="card-body">
              {activeJob ? (
                <>
                  <div className="progress-track">
                    <div className="progress-bar" style={{ width: `${Math.round(jobProgress * 100)}%` }} />
                  </div>
                  <p className="job-state">
                    Status: <strong>{activeJob.status}</strong>
                  </p>
                  <div className="job-items">
                    {activeJob.items.map((item) => (
                      <div key={item.id} className={`job-item item-${item.status}`}>
                        <span className="job-item-name">
                          {item.contactName ?? item.label}
                          <small>{item.to}</small>
                        </span>
                        <span className="job-item-state">
                          {item.status}
                          {item.attempts > 1 ? ` · try ${item.attempts}` : ''}
                        </span>
                        {item.error ? <span className="job-item-error">{item.error}</span> : null}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <p className="empty small">
                  Save numbers, then use "Send saved" to start a background publish job. Progress is
                  saved and survives reloads.
                </p>
              )}

              {publishJobs.length > 0 ? (
                <div className="recent-jobs">
                  <h4>Recent jobs</h4>
                  {publishJobs.slice(0, 5).map((job) => (
                    <button
                      key={job.id}
                      type="button"
                      className="recent-job-line"
                      onClick={() => {
                        setActiveJob(job)
                        setActiveJobId(job.id)
                        setPollNonce((value) => value + 1)
                      }}
                    >
                      <span>{formatDate(job.createdAt)}</span>
                      <span className={`status-pill status-${job.status === 'completed' ? 'sent' : job.status === 'failed' ? 'failed' : 'none'}`}>
                        {job.status}
                      </span>
                      <span>
                        {job.sent}/{job.total}
                      </span>
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        </aside>
      </div>

      {importPreview ? (
        <div className="modal-backdrop">
          <div className="modal">
            <div className="modal-head">
              <div>
                <h3>Import preview</h3>
                <p className="card-subtitle">
                  {importPreview.total} rows · {importPreview.matched} matched ·{' '}
                  {importPreview.unmatched} unmatched · {importPreview.duplicates} duplicates ·{' '}
                  {importPreview.invalid} invalid
                </p>
              </div>
            </div>
            <div className="import-preview">
              <div className="import-row import-head">
                <span>Name</span>
                <span>Phone</span>
                <span>Video</span>
                <span>Issue</span>
              </div>
              {importPreview.rows.map((row, index) => (
                <div
                  key={`${row.phone}-${index}`}
                  className={`import-row${row.issue ? ' has-issue' : row.matchedFileName ? '' : ' unmatched'}`}
                >
                  <span>{row.name || '—'}</span>
                  <span>{row.phone || '—'}</span>
                  <span>{row.matchedLabel ?? 'No match'}</span>
                  <span>{row.issue ?? ''}</span>
                </div>
              ))}
            </div>
            <div className="modal-actions">
              <button className="btn ghost" onClick={cancelImport} disabled={importing}>
                Cancel
              </button>
              <button
                className="btn primary"
                onClick={() => void confirmImport()}
                disabled={importing || importPreview.rows.every((row) => row.issue)}
              >
                {importing ? 'Importing…' : `Import ${importPreview.total - importPreview.invalid} contacts`}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
