import { Router } from 'express'
import { createId, nowIso } from '../../shared/project'
import { normalizePhone } from '../../shared/contacts'
import {
  createDefaultAppSettings,
  toPublicAppSettings,
  type AppSettings,
  type AppSettingsInput,
  type PublishTemplate,
  type SenderNumber,
} from '../../shared/settings'
import { hasMasterPassword, hashSitePassword } from '../auth'
import { getAppSettings, getCommonMedia, saveAppSettings } from '../store'

const router = Router()

const normalizeTemplates = (
  input: AppSettingsInput,
  existing: AppSettings,
): { templates?: PublishTemplate[]; error?: string } => {
  if (!input.templates) {
    return { templates: existing.templates }
  }
  if (input.templates.length === 0) {
    return { error: 'Add at least one publish template.' }
  }
  const byId = new Map(existing.templates.map((template) => [template.id, template]))
  const now = nowIso()
  const usedIds = new Set<string>()
  const templates: PublishTemplate[] = []
  for (const item of input.templates) {
    const name = typeof item.name === 'string' ? item.name.trim() : ''
    const language = typeof item.language === 'string' ? item.language.trim() : ''
    if (!name) {
      return { error: 'Every template needs a name.' }
    }
    if (!language) {
      return { error: `Template "${name}" needs a language.` }
    }
    const current = item.id ? byId.get(item.id) : undefined
    const id =
      current?.id ?? (item.id && !usedIds.has(item.id) ? item.id : createId())
    usedIds.add(id)
    templates.push({
      id,
      name,
      language,
      body: typeof item.body === 'string' ? item.body : '',
      createdAt: current?.createdAt ?? now,
      updatedAt: now,
    })
  }
  return { templates }
}

const normalizeSenders = (
  input: AppSettingsInput,
  existing: AppSettings,
  countryCode: string,
): { senderNumbers?: SenderNumber[]; error?: string } => {
  if (!input.senderNumbers) {
    return { senderNumbers: existing.senderNumbers }
  }
  const byId = new Map(existing.senderNumbers.map((sender) => [sender.id, sender]))
  const now = nowIso()
  const usedIds = new Set<string>()
  const senderNumbers: SenderNumber[] = []
  const seen = new Set<string>()
  for (const item of input.senderNumbers) {
    const label = typeof item.label === 'string' ? item.label.trim() : ''
    const rawPhone = typeof item.phone === 'string' ? item.phone : ''
    const phoneResult = normalizePhone(rawPhone, countryCode)
    if (!phoneResult.phone) {
      return { error: `Sender number "${label || rawPhone}" is not valid.` }
    }
    if (seen.has(phoneResult.phone)) {
      return { error: `Sender number ${phoneResult.phone} is listed twice.` }
    }
    seen.add(phoneResult.phone)
    const current = item.id ? byId.get(item.id) : undefined
    const id =
      current?.id ?? (item.id && !usedIds.has(item.id) ? item.id : createId())
    usedIds.add(id)
    senderNumbers.push({
      id,
      label: label || phoneResult.phone,
      phone: phoneResult.phone,
      createdAt: current?.createdAt ?? now,
      updatedAt: now,
    })
  }
  return { senderNumbers }
}

router.get('/', (_req, res) => {
  res.json(toPublicAppSettings(getAppSettings(), hasMasterPassword()))
})

router.put('/', (req, res) => {
  const input = (req.body ?? {}) as AppSettingsInput
  const existing = getAppSettings()
  const seed = createDefaultAppSettings({
    language: process.env.DOUBLETICK_TEMPLATE_LANGUAGE,
    from: process.env.DOUBLETICK_FROM,
    countryCode: process.env.DEFAULT_COUNTRY_CODE,
  })
  const base = existing.templates.length > 0 ? existing : seed
  const countryCode =
    typeof input.countryCode === 'string'
      ? input.countryCode.replace(/[^\d]/g, '') || base.countryCode
      : base.countryCode

  const templateResult = normalizeTemplates(input, base)
  if (!templateResult.templates) {
    res.status(400).json({ error: templateResult.error ?? 'Templates are invalid.' })
    return
  }
  const senderResult = normalizeSenders(input, base, countryCode)
  if (!senderResult.senderNumbers) {
    res.status(400).json({ error: senderResult.error ?? 'Sender numbers are invalid.' })
    return
  }

  const templates = templateResult.templates
  const senderNumbers = senderResult.senderNumbers
  const templateIds = new Set(templates.map((template) => template.id))
  const senderIds = new Set(senderNumbers.map((sender) => sender.id))
  const defaultTemplateId =
    input.defaultTemplateId && templateIds.has(input.defaultTemplateId)
      ? input.defaultTemplateId
      : base.defaultTemplateId && templateIds.has(base.defaultTemplateId)
        ? base.defaultTemplateId
        : templates[0]?.id
  const defaultSenderId =
    input.defaultSenderId && senderIds.has(input.defaultSenderId)
      ? input.defaultSenderId
      : base.defaultSenderId && senderIds.has(base.defaultSenderId)
        ? base.defaultSenderId
        : senderNumbers[0]?.id

  let defaultLogoMediaId = base.defaultLogoMediaId
  if (input.defaultLogoMediaId !== undefined) {
    if (input.defaultLogoMediaId === null || input.defaultLogoMediaId === '') {
      defaultLogoMediaId = undefined
    } else if (typeof input.defaultLogoMediaId === 'string') {
      const logo = getCommonMedia(input.defaultLogoMediaId)
      if (!logo || logo.kind !== 'image') {
        res.status(400).json({ error: 'Choose an image from common media as the default logo.' })
        return
      }
      defaultLogoMediaId = logo.id
    } else {
      res.status(400).json({ error: 'The default logo is invalid.' })
      return
    }
  }

  let sitePasswordHash = base.sitePasswordHash
  let sitePasswordSalt = base.sitePasswordSalt
  if (input.sitePassword === null) {
    sitePasswordHash = undefined
    sitePasswordSalt = undefined
  } else if (typeof input.sitePassword === 'string' && input.sitePassword.trim()) {
    const hashed = hashSitePassword(input.sitePassword.trim())
    sitePasswordHash = hashed.sitePasswordHash
    sitePasswordSalt = hashed.sitePasswordSalt
  }

  const saved = saveAppSettings({
    templates,
    senderNumbers,
    defaultTemplateId,
    defaultSenderId,
    defaultLogoMediaId,
    countryCode,
    sitePasswordHash,
    sitePasswordSalt,
  })
  res.json(toPublicAppSettings(saved, hasMasterPassword()))
})

export default router
