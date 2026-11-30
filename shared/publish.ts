export type PublishStatus = 'sent' | 'failed'

export interface PublishRecord {
  id: string
  projectId: string
  jobId: string
  fileName: string
  to: string
  body: string
  templateName: string
  language: string
  status: PublishStatus
  messageId?: string
  error?: string
  mediaUrl?: string
  createdAt: string
  updatedAt: string
}

export interface PublishResult {
  fileName: string
  to: string
  status: string
  messageId?: string
  error?: string
  whatsappFileSizeBytes?: number
}

export interface PublishRequestMessage {
  fileName: string
  to: string
  body: string
}

export interface PublishRequest {
  jobId?: string
  from?: string
  templateName?: string
  language?: string
  messages: PublishRequestMessage[]
}

export interface PublishResponse {
  results: PublishResult[]
}