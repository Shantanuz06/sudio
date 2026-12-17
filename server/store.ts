import fs from 'node:fs'
import path from 'node:path'
import {
  PROJECT_SCHEMA_VERSION,
  nowIso,
  type MediaAsset,
  type Project,
  type StartSegmentTailConfig,
} from '../shared/project'
import { createStartSegmentTailConfig } from '../shared/start-segment-tail'
import type { RenderJob } from '../shared/jobs'
import type { PublishRecord } from '../shared/publish'
import type { Contact } from '../shared/contacts'
import type { PublishJob } from '../shared/publish-jobs'
import type { PublishSettings } from '../shared/publish-settings'
import { createDefaultAppSettings, type AppSettings } from '../shared/settings'
import { DB_FILE, DATA_DIR, RENDER_DIR } from './paths'

interface Database {
  projects: Record<string, Project>
  jobs: Record<string, RenderJob>
  publishes: Record<string, PublishRecord>
  contacts: Record<string, Contact>
  publishJobs: Record<string, PublishJob>
  publishSettings: Record<string, PublishSettings>
  appSettings: AppSettings
  commonMedia: Record<string, MediaAsset>
}

let cache: Database | null = null

const seedAppSettings = (): AppSettings =>
  createDefaultAppSettings({
    language: process.env.DOUBLETICK_TEMPLATE_LANGUAGE,
    from: process.env.DOUBLETICK_FROM,
    countryCode: process.env.DEFAULT_COUNTRY_CODE,
  })

const emptyDatabase = (): Database => ({
  projects: {},
  jobs: {},
  publishes: {},
  contacts: {},
  publishJobs: {},
  publishSettings: {},
  appSettings: seedAppSettings(),
  commonMedia: {},
})

const statFile = (filePath: string): { sizeBytes?: number; finishedAt?: string } => {
  try {
    const stat = fs.statSync(filePath)
    return { sizeBytes: stat.size, finishedAt: stat.mtime.toISOString() }
  } catch {
    return {}
  }
}

const withOutputMetadata = (job: RenderJob): RenderJob => {
  if (job.outputs.length === 0) {
    return job
  }
  let previousFinishedAt = job.createdAt
  const outputs = job.outputs.map((output) => {
    const stat = statFile(path.join(RENDER_DIR, job.projectId, job.id, output.fileName))
    const finishedAt = output.finishedAt ?? stat.finishedAt
    const startedAt = output.startedAt ?? previousFinishedAt
    const sizeBytes = output.sizeBytes ?? stat.sizeBytes
    if (!finishedAt) {
      return sizeBytes === undefined ? output : { ...output, sizeBytes }
    }
    previousFinishedAt = finishedAt
    return { ...output, startedAt, finishedAt, sizeBytes }
  })
  return { ...job, outputs }
}

function migrateProject(raw: unknown): { project: Project; changed: boolean } {
  const value = raw as Record<string, unknown>
  const legacyKind = value.kind === 'deepdaan'
  const legacyFormat = value.formatId === 'deepdaan'
  const legacyConfig = value.deepdaan as StartSegmentTailConfig | undefined
  const legacyKey = 'deepdaan' in value
  const kind =
    legacyKind || value.kind === 'start-segment-tail' ? 'start-segment-tail' : 'segments'
  const project = {
    ...value,
    kind,
    formatId: legacyFormat ? 'start-segment-tail' : value.formatId,
    schemaVersion: PROJECT_SCHEMA_VERSION,
  } as Record<string, unknown>
  let legacyCardLabel = false
  let missingMediaInserts = false
  if (kind === 'start-segment-tail') {
    const config =
      (value.startSegmentTail as StartSegmentTailConfig | undefined) ??
      legacyConfig ??
      createStartSegmentTailConfig()
    legacyCardLabel = config.cardLabel === 'Deepdaan'
    const headMedia = Array.isArray(config.headMedia) ? config.headMedia : []
    const tailMedia = Array.isArray(config.tailMedia) ? config.tailMedia : []
    missingMediaInserts = !Array.isArray(config.headMedia) || !Array.isArray(config.tailMedia)
    project.startSegmentTail = {
      ...config,
      headMedia,
      tailMedia,
      cardLabel: legacyCardLabel ? 'Start · Segment · Tail' : config.cardLabel,
    }
    delete project.deepdaan
  }
  return {
    project: project as unknown as Project,
    changed:
      legacyKind || legacyFormat || legacyKey || legacyCardLabel || missingMediaInserts,
  }
}

function migrateAppSettings(raw: AppSettings | undefined): AppSettings {
  const base = seedAppSettings()
  if (!raw) {
    return base
  }
  const templates = Array.isArray(raw.templates) && raw.templates.length > 0 ? raw.templates : base.templates
  const senderNumbers = Array.isArray(raw.senderNumbers) ? raw.senderNumbers : base.senderNumbers
  const templateIds = new Set(templates.map((template) => template.id))
  const senderIds = new Set(senderNumbers.map((sender) => sender.id))
  return {
    templates,
    senderNumbers,
    defaultTemplateId:
      raw.defaultTemplateId && templateIds.has(raw.defaultTemplateId)
        ? raw.defaultTemplateId
        : templates[0]?.id,
    defaultSenderId:
      raw.defaultSenderId && senderIds.has(raw.defaultSenderId)
        ? raw.defaultSenderId
        : senderNumbers[0]?.id,
    defaultLogoMediaId: raw.defaultLogoMediaId,
    countryCode: raw.countryCode?.replace(/[^\d]/g, '') || base.countryCode,
    sitePasswordHash: raw.sitePasswordHash,
    sitePasswordSalt: raw.sitePasswordSalt,
    updatedAt: raw.updatedAt || nowIso(),
  }
}

function readDatabase(): Database {
  if (cache) {
    return cache
  }
  fs.mkdirSync(DATA_DIR, { recursive: true })
  if (!fs.existsSync(DB_FILE)) {
    cache = emptyDatabase()
    return cache
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8')
  const parsed = JSON.parse(raw) as {
    projects?: Record<string, unknown>
    jobs?: Record<string, RenderJob>
    publishes?: Record<string, PublishRecord>
    contacts?: Record<string, Contact>
    publishJobs?: Record<string, PublishJob>
    publishSettings?: Record<string, PublishSettings>
    appSettings?: AppSettings
    commonMedia?: Record<string, MediaAsset>
  }
  const projects: Record<string, Project> = {}
  let changed = false
  for (const [id, project] of Object.entries(parsed.projects ?? {})) {
    const migrated = migrateProject(project)
    projects[id] = migrated.project
    changed = changed || migrated.changed
  }
  const appSettings = migrateAppSettings(parsed.appSettings)
  if (!parsed.appSettings) {
    changed = true
  }
  const database: Database = {
    projects,
    jobs: parsed.jobs ?? {},
    publishes: parsed.publishes ?? {},
    contacts: parsed.contacts ?? {},
    publishJobs: parsed.publishJobs ?? {},
    publishSettings: parsed.publishSettings ?? {},
    appSettings,
    commonMedia: parsed.commonMedia ?? {},
  }
  if (changed) {
    writeDatabase(database)
  } else {
    cache = database
  }
  return database
}

function writeDatabase(database: Database): void {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const tempFile = `${DB_FILE}.tmp`
  fs.writeFileSync(tempFile, JSON.stringify(database, null, 2), 'utf8')
  fs.renameSync(tempFile, DB_FILE)
  cache = database
}

export function listProjects(): Project[] {
  return Object.values(readDatabase().projects).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  )
}

export function getProject(id: string): Project | undefined {
  return readDatabase().projects[id]
}

export function saveProject(project: Project): Project {
  const database = readDatabase()
  const saved: Project = { ...project, updatedAt: nowIso() }
  database.projects[saved.id] = saved
  writeDatabase(database)
  return saved
}

export function deleteProject(id: string): boolean {
  const database = readDatabase()
  if (!database.projects[id]) {
    return false
  }
  delete database.projects[id]
  for (const [jobId, job] of Object.entries(database.jobs)) {
    if (job.projectId === id) {
      delete database.jobs[jobId]
    }
  }
  for (const [publishId, record] of Object.entries(database.publishes)) {
    if (record.projectId === id) {
      delete database.publishes[publishId]
    }
  }
  for (const [contactId, contact] of Object.entries(database.contacts)) {
    if (contact.projectId === id) {
      delete database.contacts[contactId]
    }
  }
  for (const [publishJobId, job] of Object.entries(database.publishJobs)) {
    if (job.projectId === id) {
      delete database.publishJobs[publishJobId]
    }
  }
  delete database.publishSettings[id]
  writeDatabase(database)
  return true
}

export function saveJob(job: RenderJob): RenderJob {
  const database = readDatabase()
  const saved: RenderJob = { ...job, updatedAt: nowIso() }
  database.jobs[saved.id] = saved
  writeDatabase(database)
  return saved
}

export function getJob(id: string): RenderJob | undefined {
  const job = readDatabase().jobs[id]
  return job ? withOutputMetadata(job) : undefined
}

export function listJobsByProject(projectId: string): RenderJob[] {
  return Object.values(readDatabase().jobs)
    .filter((job) => job.projectId === projectId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .map(withOutputMetadata)
}

export function listPublishesByProject(projectId: string): PublishRecord[] {
  return Object.values(readDatabase().publishes)
    .filter((record) => record.projectId === projectId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function savePublish(record: PublishRecord): PublishRecord {
  const database = readDatabase()
  const saved: PublishRecord = { ...record, updatedAt: nowIso() }
  database.publishes[saved.id] = saved
  writeDatabase(database)
  return saved
}

export function listAllJobs(): RenderJob[] {
  return Object.values(readDatabase().jobs)
}

export function listContactsByProject(projectId: string): Contact[] {
  return Object.values(readDatabase().contacts)
    .filter((contact) => contact.projectId === projectId)
    .sort((a, b) => a.name.localeCompare(b.name))
}

export function getContact(projectId: string, contactId: string): Contact | undefined {
  const contact = readDatabase().contacts[contactId]
  return contact && contact.projectId === projectId ? contact : undefined
}

export function saveContact(contact: Contact): Contact {
  const database = readDatabase()
  const saved: Contact = { ...contact, updatedAt: nowIso() }
  database.contacts[saved.id] = saved
  writeDatabase(database)
  return saved
}

export function saveContacts(contacts: Contact[]): Contact[] {
  if (contacts.length === 0) {
    return []
  }
  const database = readDatabase()
  const saved: Contact[] = []
  for (const contact of contacts) {
    const record: Contact = { ...contact, updatedAt: nowIso() }
    database.contacts[record.id] = record
    saved.push(record)
  }
  writeDatabase(database)
  return saved
}

export function deleteContact(projectId: string, contactId: string): boolean {
  const database = readDatabase()
  const contact = database.contacts[contactId]
  if (!contact || contact.projectId !== projectId) {
    return false
  }
  delete database.contacts[contactId]
  writeDatabase(database)
  return true
}

export function deleteContactsByProject(projectId: string): number {
  const database = readDatabase()
  let removed = 0
  for (const [contactId, contact] of Object.entries(database.contacts)) {
    if (contact.projectId === projectId) {
      delete database.contacts[contactId]
      removed += 1
    }
  }
  if (removed > 0) {
    writeDatabase(database)
  }
  return removed
}

export function listPublishJobsByProject(projectId: string): PublishJob[] {
  return Object.values(readDatabase().publishJobs)
    .filter((job) => job.projectId === projectId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function getPublishJob(id: string): PublishJob | undefined {
  return readDatabase().publishJobs[id]
}

export function savePublishJob(job: PublishJob): PublishJob {
  const database = readDatabase()
  const saved: PublishJob = { ...job, updatedAt: nowIso() }
  database.publishJobs[saved.id] = saved
  writeDatabase(database)
  return saved
}

export function listAllPublishJobs(): PublishJob[] {
  return Object.values(readDatabase().publishJobs)
}

export function getPublishSettings(projectId: string): PublishSettings | undefined {
  return readDatabase().publishSettings[projectId]
}

export function savePublishSettings(
  settings: Omit<PublishSettings, 'updatedAt'>,
): PublishSettings {
  const database = readDatabase()
  const saved: PublishSettings = { ...settings, updatedAt: nowIso() }
  database.publishSettings[saved.projectId] = saved
  writeDatabase(database)
  return saved
}

export function getAppSettings(): AppSettings {
  return readDatabase().appSettings
}

export function saveAppSettings(settings: Omit<AppSettings, 'updatedAt'>): AppSettings {
  const database = readDatabase()
  const saved: AppSettings = { ...settings, updatedAt: nowIso() }
  database.appSettings = saved
  writeDatabase(database)
  return saved
}

export function listCommonMedia(): MediaAsset[] {
  return Object.values(readDatabase().commonMedia).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
}

export function getCommonMedia(id: string): MediaAsset | undefined {
  return readDatabase().commonMedia[id]
}

export function clearDefaultLogoMedia(mediaId: string): void {
  const database = readDatabase()
  if (database.appSettings.defaultLogoMediaId !== mediaId) {
    return
  }
  database.appSettings = {
    ...database.appSettings,
    defaultLogoMediaId: undefined,
    updatedAt: nowIso(),
  }
  writeDatabase(database)
}

export function saveCommonMedia(asset: MediaAsset): MediaAsset {
  const database = readDatabase()
  database.commonMedia[asset.id] = asset
  writeDatabase(database)
  return asset
}

export function deleteCommonMedia(id: string): MediaAsset | undefined {
  const database = readDatabase()
  const asset = database.commonMedia[id]
  if (!asset) {
    return undefined
  }
  delete database.commonMedia[id]
  writeDatabase(database)
  return asset
}
