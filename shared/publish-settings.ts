import type { Id } from './project'
import {
  DEFAULT_TEMPLATE_LANGUAGE,
  DEFAULT_TEMPLATE_NAME,
} from './settings'

export { DEFAULT_TEMPLATE_LANGUAGE, DEFAULT_TEMPLATE_NAME }

export interface PublishSettings {
  projectId: Id
  templateId?: Id
  senderId?: Id
  templateName: string
  language: string
  body: string
  updatedAt: string
}

export interface PublishSettingsInput {
  templateId?: Id | null
  senderId?: Id | null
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
