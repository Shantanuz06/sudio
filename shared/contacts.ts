import type { Id } from './project'

export type ContactStatus = 'pending' | 'sent' | 'failed'

export interface Contact {
  id: Id
  projectId: Id
  name: string
  phone: string
  body?: string
  matchKey: string
  fileName?: string
  status: ContactStatus
  messageId?: string
  error?: string
  createdAt: string
  updatedAt: string
}

export interface ContactImportRow {
  name: string
  phone: string
  body?: string
  matchKey: string
  matchedFileName?: string
  matchedLabel?: string
  issue?: string
}

export interface ContactImportPreview {
  fileName: string
  rows: ContactImportRow[]
  total: number
  matched: number
  unmatched: number
  duplicates: number
  invalid: number
}

export interface ContactImportResult extends ContactImportPreview {
  imported: number
  skipped: number
}

export interface ContactInput {
  name: string
  phone: string
  body?: string
  fileName?: string
}

export interface ContactBulkResult {
  contacts: Contact[]
  skipped: number
}

const SPONSOR_PREFIX = /^\s*sponsor\s*[:-]\s*/

export const normalizeContactName = (value: string): string =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .replace(SPONSOR_PREFIX, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()

export const normalizePhone = (
  raw: string,
  countryCode = '91',
): { phone?: string; error?: string } => {
  const trimmed = String(raw ?? '').trim()
  if (!trimmed) {
    return { error: 'Missing phone number.' }
  }
  const hadPlus = trimmed.startsWith('+') || trimmed.startsWith('00')
  let digits = trimmed.replace(/[^\d]/g, '')
  if (!digits) {
    return { error: `Invalid phone number "${trimmed}".` }
  }
  const country = countryCode.replace(/[^\d]/g, '') || '91'
  if (hadPlus) {
    digits = digits.replace(/^00/, '')
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = country + digits.slice(1)
  } else if (digits.length <= 10) {
    digits = country + digits
  }
  if (digits.length < 10 || digits.length > 15) {
    return { error: `Invalid phone number "${trimmed}".` }
  }
  return { phone: `+${digits}` }
}
