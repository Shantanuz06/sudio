import type { Id } from './project'

export type PublishJobStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled'
export type PublishItemStatus = 'pending' | 'sending' | 'sent' | 'failed' | 'skipped'

export interface PublishJobItem {
  id: Id
  contactId?: Id
  contactName?: string
  fileName: string
  label: string
  to: string
  body: string
  status: PublishItemStatus
  attempts: number
  messageId?: string
  error?: string
  updatedAt: string
}

export interface PublishJob {
  id: Id
  projectId: Id
  renderJobId: Id
  status: PublishJobStatus
  templateName: string
  language: string
  from?: string
  senderId?: Id
  body: string
  total: number
  sent: number
  failed: number
  skipped: number
  items: PublishJobItem[]
  error?: string
  createdAt: string
  updatedAt: string
}

export interface PublishJobRequest {
  renderJobId?: Id
  templateName?: string
  language?: string
  body?: string
  from?: string
  senderId?: Id
  contactIds?: Id[]
}
