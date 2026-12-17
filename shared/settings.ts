import { createId, nowIso, type Id } from './project'

export const DEFAULT_TEMPLATE_NAME = 'videos_sender'
export const DEFAULT_TEMPLATE_LANGUAGE = 'en'
export const DEFAULT_COUNTRY_CODE = '91'

export interface PublishTemplate {
  id: Id
  name: string
  language: string
  body: string
  createdAt: string
  updatedAt: string
}

export interface SenderNumber {
  id: Id
  label: string
  phone: string
  createdAt: string
  updatedAt: string
}

export interface AppSettings {
  templates: PublishTemplate[]
  senderNumbers: SenderNumber[]
  defaultTemplateId?: Id
  defaultSenderId?: Id
  defaultLogoMediaId?: Id
  countryCode: string
  sitePasswordHash?: string
  sitePasswordSalt?: string
  updatedAt: string
}

export interface PublicAppSettings {
  templates: PublishTemplate[]
  senderNumbers: SenderNumber[]
  defaultTemplateId?: Id
  defaultSenderId?: Id
  defaultLogoMediaId?: Id
  countryCode: string
  hasSitePassword: boolean
  hasMasterPassword: boolean
  updatedAt: string
}

export interface PublishTemplateInput {
  id?: Id
  name: string
  language: string
  body: string
}

export interface SenderNumberInput {
  id?: Id
  label: string
  phone: string
}

export interface AppSettingsInput {
  templates?: PublishTemplateInput[]
  senderNumbers?: SenderNumberInput[]
  defaultTemplateId?: Id | null
  defaultSenderId?: Id | null
  defaultLogoMediaId?: Id | null
  countryCode?: string
  sitePassword?: string | null
}

export interface AppSettingsSeed {
  templateName?: string
  language?: string
  from?: string
  countryCode?: string
}

const createTemplate = (
  name: string,
  language: string,
  body: string,
): PublishTemplate => {
  const now = nowIso()
  return {
    id: createId(),
    name,
    language,
    body,
    createdAt: now,
    updatedAt: now,
  }
}

const createSender = (label: string, phone: string): SenderNumber => {
  const now = nowIso()
  return {
    id: createId(),
    label,
    phone,
    createdAt: now,
    updatedAt: now,
  }
}

export const createDefaultAppSettings = (seed: AppSettingsSeed = {}): AppSettings => {
  const template = createTemplate(
    seed.templateName?.trim() || DEFAULT_TEMPLATE_NAME,
    seed.language?.trim() || DEFAULT_TEMPLATE_LANGUAGE,
    '',
  )
  const from = seed.from?.trim()
  const sender = from ? createSender('Primary sender', from) : undefined
  return {
    templates: [template],
    senderNumbers: sender ? [sender] : [],
    defaultTemplateId: template.id,
    defaultSenderId: sender?.id,
    countryCode: seed.countryCode?.replace(/[^\d]/g, '') || DEFAULT_COUNTRY_CODE,
    updatedAt: nowIso(),
  }
}

export const emptyAppSettings = (): PublicAppSettings => ({
  templates: [],
  senderNumbers: [],
  countryCode: DEFAULT_COUNTRY_CODE,
  hasSitePassword: false,
  hasMasterPassword: false,
  updatedAt: '',
})

export const toPublicAppSettings = (
  settings: AppSettings,
  hasMasterPassword: boolean,
): PublicAppSettings => ({
  templates: settings.templates,
  senderNumbers: settings.senderNumbers,
  defaultTemplateId: settings.defaultTemplateId,
  defaultSenderId: settings.defaultSenderId,
  defaultLogoMediaId: settings.defaultLogoMediaId,
  countryCode: settings.countryCode,
  hasSitePassword: Boolean(settings.sitePasswordHash && settings.sitePasswordSalt),
  hasMasterPassword,
  updatedAt: settings.updatedAt,
})
