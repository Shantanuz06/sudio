import { Router } from 'express'
import multer from 'multer'
import writeXlsxFile from 'write-excel-file/node'
import { createId, nowIso } from '../../shared/project'
import type {
  Contact,
  ContactBulkResult,
  ContactImportResult,
  ContactInput,
} from '../../shared/contacts'
import { normalizeContactName, normalizePhone } from '../../shared/contacts'
import {
  deleteContact,
  deleteContactsByProject,
  getContact,
  getProject,
  listContactsByProject,
  listJobsByProject,
  saveContact,
  saveContacts,
} from '../store'
import { buildContactImport, parseSpreadsheet } from '../spreadsheet'
import { param } from '../http'

const router = Router()

const importUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 15 * 1024 * 1024 },
})

const defaultCountryCode = (): string => process.env.DEFAULT_COUNTRY_CODE ?? '91'

router.get('/:projectId/contacts', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  res.json(listContactsByProject(project.id))
})

router.get('/:projectId/contacts/template', async (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const jobs = listJobsByProject(project.id)
  const requestedJobId = typeof req.query.jobId === 'string' ? req.query.jobId : undefined
  const job = requestedJobId
    ? jobs.find((candidate) => candidate.id === requestedJobId && candidate.status === 'completed')
    : jobs.find((candidate) => candidate.status === 'completed')
  const rows: string[][] = [['#', 'name', 'phone', 'body']]
  if (job && job.outputs.length > 0) {
    job.outputs.forEach((output, index) => {
      rows.push([String(index + 1), output.label, '', ''])
    })
  } else {
    rows.push(['1', 'John Doe', '+919999999999', 'Hello John'])
  }
  try {
    const buffer = await writeXlsxFile(rows).toBuffer()
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    )
    res.setHeader('Content-Disposition', 'attachment; filename="contacts-template.xlsx"')
    res.send(buffer)
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Could not build the template.',
    })
  }
})

router.post('/:projectId/contacts/import', importUpload.single('file'), async (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  if (!req.file) {
    res.status(400).json({ error: 'Choose an .xlsx or .csv file to import.' })
    return
  }

  try {
    const rawRows = await parseSpreadsheet(req.file.originalname, req.file.buffer)
    if (rawRows.length === 0) {
      res.status(400).json({ error: 'The spreadsheet has no contact rows.' })
      return
    }
    const jobs = listJobsByProject(project.id)
    const requestedJobId = typeof req.query.jobId === 'string' ? req.query.jobId : undefined
    const requestedJob = requestedJobId
      ? jobs.find((job) => job.id === requestedJobId && job.status === 'completed')
      : undefined
    const outputs = (requestedJob ?? jobs.find((job) => job.status === 'completed'))?.outputs ?? []
    const existing = listContactsByProject(project.id)
    const existingPhones = new Set(existing.map((contact) => contact.phone))
    const preview = buildContactImport(req.file.originalname, rawRows, outputs, {
      countryCode: defaultCountryCode(),
      existingPhones,
    })

    if (req.query.preview === '1' || req.query.preview === 'true') {
      res.json(preview)
      return
    }

    const now = nowIso()
    const created: Contact[] = []
    for (const row of preview.rows) {
      if (row.issue) {
        continue
      }
      created.push({
        id: createId(),
        projectId: project.id,
        name: row.name,
        phone: row.phone,
        body: row.body,
        matchKey: row.matchKey,
        fileName: row.matchedFileName,
        status: 'pending',
        createdAt: now,
        updatedAt: now,
      })
    }
    saveContacts(created)
    const result: ContactImportResult = {
      ...preview,
      imported: created.length,
      skipped: preview.rows.length - created.length,
    }
    res.status(201).json(result)
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Could not read the spreadsheet.',
    })
  }
})

router.post('/:projectId/contacts/bulk', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const body = req.body as { contacts?: ContactInput[] } | null
  const inputs = Array.isArray(body?.contacts) ? body.contacts : []
  if (inputs.length === 0) {
    res.status(400).json({ error: 'contacts array is required.' })
    return
  }

  const existing = listContactsByProject(project.id)
  const byPhone = new Map(existing.map((contact) => [contact.phone, contact]))
  const byKey = new Map(existing.map((contact) => [contact.matchKey, contact]))
  const seenPhones = new Set<string>()
  const saved: Contact[] = []
  const now = nowIso()
  let skipped = 0

  for (const input of inputs) {
    const rawName = typeof input?.name === 'string' ? input.name.trim() : ''
    const fileName =
      typeof input?.fileName === 'string' ? input.fileName.trim() : ''
    const name = rawName || fileName.replace(/\.[^.]+$/, '') || 'Video'
    const phoneResult = normalizePhone(
      typeof input?.phone === 'string' ? input.phone : '',
      defaultCountryCode(),
    )
    if (!phoneResult.phone || seenPhones.has(phoneResult.phone)) {
      skipped += 1
      continue
    }
    seenPhones.add(phoneResult.phone)
    const matchKey = normalizeContactName(name)
    const current = byPhone.get(phoneResult.phone) ?? byKey.get(matchKey)
    if (current) {
      byPhone.delete(current.phone)
      byKey.delete(current.matchKey)
    }
    const bodyText =
      typeof input.body === 'string' && input.body.trim() ? input.body.trim() : current?.body
    const resolvedFileName = fileName || current?.fileName
    const contact: Contact = current
      ? {
          ...current,
          name,
          phone: phoneResult.phone,
          body: bodyText,
          matchKey,
          fileName: resolvedFileName,
          updatedAt: now,
        }
      : {
          id: createId(),
          projectId: project.id,
          name,
          phone: phoneResult.phone,
          body: bodyText,
          matchKey,
          fileName: resolvedFileName,
          status: 'pending',
          createdAt: now,
          updatedAt: now,
        }
    byPhone.set(contact.phone, contact)
    byKey.set(contact.matchKey, contact)
    saved.push(contact)
  }

  saveContacts(saved)
  const result: ContactBulkResult = { contacts: saved, skipped }
  res.status(201).json(result)
})

router.post('/:projectId/contacts', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const body = req.body as Partial<ContactInput> | null
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const fileName = typeof body?.fileName === 'string' ? body.fileName.trim() : ''
  const phoneInput = typeof body?.phone === 'string' ? body.phone : ''
  if (!name) {
    res.status(400).json({ error: 'Contact name is required.' })
    return
  }
  const phoneResult = normalizePhone(phoneInput, defaultCountryCode())
  if (!phoneResult.phone) {
    res.status(400).json({ error: phoneResult.error ?? 'Invalid phone number.' })
    return
  }
  const duplicate = listContactsByProject(project.id).some(
    (contact) => contact.phone === phoneResult.phone,
  )
  if (duplicate) {
    res.status(409).json({ error: 'That phone number is already in the contact list.' })
    return
  }
  const now = nowIso()
  const contact: Contact = {
    id: createId(),
    projectId: project.id,
    name,
    phone: phoneResult.phone,
    body: typeof body?.body === 'string' && body.body.trim() ? body.body.trim() : undefined,
    matchKey: normalizeContactName(name),
    fileName: fileName || undefined,
    status: 'pending',
    createdAt: now,
    updatedAt: now,
  }
  res.status(201).json(saveContact(contact))
})

router.put('/:projectId/contacts/:contactId', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const contact = getContact(project.id, param(req.params.contactId))
  if (!contact) {
    res.status(404).json({ error: 'Contact not found.' })
    return
  }
  const body = req.body as Partial<ContactInput> | null
  const name = typeof body?.name === 'string' ? body.name.trim() : contact.name
  const phoneInput = typeof body?.phone === 'string' ? body.phone : contact.phone
  if (!name) {
    res.status(400).json({ error: 'Contact name is required.' })
    return
  }
  const phoneResult = normalizePhone(phoneInput, defaultCountryCode())
  if (!phoneResult.phone) {
    res.status(400).json({ error: phoneResult.error ?? 'Invalid phone number.' })
    return
  }
  const updated: Contact = {
    ...contact,
    name,
    phone: phoneResult.phone,
    body: typeof body?.body === 'string' ? body.body.trim() || undefined : contact.body,
    matchKey: normalizeContactName(name),
  }
  res.json(saveContact(updated))
})

router.delete('/:projectId/contacts/:contactId', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const removed = deleteContact(project.id, param(req.params.contactId))
  if (!removed) {
    res.status(404).json({ error: 'Contact not found.' })
    return
  }
  res.json({ ok: true })
})

router.delete('/:projectId/contacts', (req, res) => {
  const project = getProject(param(req.params.projectId))
  if (!project) {
    res.status(404).json({ error: 'Project not found.' })
    return
  }
  const removed = deleteContactsByProject(project.id)
  res.json({ ok: true, removed })
})

export default router
