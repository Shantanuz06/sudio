import type { Id } from './project'

export const DEFAULT_TEMPLATE_NAME = 'videos_sender'
export const DEFAULT_TEMPLATE_LANGUAGE = 'en'

export interface PublishSettings {
  projectId: Id
  templateName: string
  language: string
  body: string
  updatedAt: string
}

export interface PublishSettingsInput {
  templateName?: string
  language?: string
  body?: string
}

export const defaultPublishSettings = (projectId: Id): PublishSettings => ({
  projectId,
  templateName: DEFAULT_TEMPLATE_NAME,
  language: DEFAULT_TEMPLATE_LANGUAGE,
  body: '',
  updatedAt: '',
})
