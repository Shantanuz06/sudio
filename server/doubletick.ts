import doubletick from '@api/doubletick'
import type { TemplateMessageResult } from '@api/doubletick'

const DEFAULT_BASE_URL = 'https://public.doubletick.io'
const API_BASE_URL = (process.env.DOUBLETICK_API_BASE_URL ?? DEFAULT_BASE_URL).replace(/\/$/, '')
const API_KEY = process.env.DOUBLETICK_API_KEY ?? ''
const TEMPLATE_LANGUAGE = process.env.DOUBLETICK_TEMPLATE_LANGUAGE ?? 'en'
const FROM = process.env.DOUBLETICK_FROM ?? ''
const DEFAULT_TEMPLATE = 'videos_sender'

export const doubleTickDefaults = {
  templateName: DEFAULT_TEMPLATE,
  templateLanguage: TEMPLATE_LANGUAGE,
  from: FROM,
  configured: Boolean(API_KEY),
}

let configured = false

const client = () => {
  if (!configured) {
    if (API_KEY) {
      doubletick.auth(API_KEY)
    }
    if (API_BASE_URL && API_BASE_URL !== DEFAULT_BASE_URL) {
      doubletick.server(API_BASE_URL)
    }
    configured = true
  }
  return doubletick
}

export interface DoubleTickSendResult {
  status: string
  messageId?: string
  error?: string
}

export const uploadMedia = async (
  filePath: string,
): Promise<{ mediaUrl: string; expiresIn: number }> => {
  const response = await client().uploadMedia({ file: filePath })
  const mediaUrl = response.data?.mediaUrl
  if (!mediaUrl) {
    throw new Error('DoubleTick media upload did not return a mediaUrl.')
  }
  return { mediaUrl, expiresIn: response.data.expiresIn ?? 86400 }
}

const pickResult = (data: unknown): TemplateMessageResult => {
  if (Array.isArray(data)) {
    return (data[0] ?? {}) as TemplateMessageResult
  }
  if (data && typeof data === 'object') {
    const record = data as Record<string, unknown>
    if (Array.isArray(record.messages)) {
      return (record.messages[0] ?? {}) as TemplateMessageResult
    }
    return record as TemplateMessageResult
  }
  return {}
}

export const sendTemplate = async (params: {
  from?: string
  to: string
  mediaUrl?: string
  body?: string
  templateName?: string
  language?: string
}): Promise<DoubleTickSendResult> => {
  const from = params.from || FROM
  const content = {
    templateName: params.templateName || DEFAULT_TEMPLATE,
    language: params.language || TEMPLATE_LANGUAGE,
    templateData: {
      header: {
        type: 'VIDEO',
        ...(params.mediaUrl ? { mediaUrl: params.mediaUrl } : {}),
      },
      body: {
        placeholders: params.body ? [params.body] : [],
      },
    },
  }

  let response: Awaited<
    ReturnType<ReturnType<typeof client>['outgoingMessagesWhatsappTemplate']>
  >
  try {
    response = await client().outgoingMessagesWhatsappTemplate({
      messages: [
        {
          ...(from ? { from } : {}),
          to: params.to,
          content,
        },
      ],
    })
  } catch (error) {
    const record =
      error && typeof error === 'object'
        ? (error as { data?: unknown; message?: unknown })
        : undefined
    const data =
      record?.data && typeof record.data === 'object'
        ? (record.data as Record<string, unknown>)
        : undefined
    const detail =
      (typeof data?.message === 'string' && data.message.trim()) ||
      (typeof data?.error === 'string' && data.error.trim()) ||
      (typeof record?.message === 'string' && record.message.trim())
    return {
      status: 'FAILED',
      error: detail || 'DoubleTick request failed.',
    }
  }

  const result = pickResult(response.data)
  const status = typeof result.status === 'string' ? result.status : 'UNKNOWN'
  const failed = status === 'FAILED'
  return {
    status,
    messageId: typeof result.messageId === 'string' ? result.messageId : undefined,
    error: failed ? String(result.errorMessage ?? 'DoubleTick reported failure.') : undefined,
  }
}
