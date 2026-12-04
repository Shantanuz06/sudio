import path from 'node:path'
import { readSheet } from 'read-excel-file/node'
import {
  normalizeContactName,
  normalizePhone,
  type ContactImportPreview,
  type ContactImportRow,
} from '../shared/contacts'

export interface RawContactRow {
  name: string
  phone: string
  body: string
}

type Cell = string | number | boolean | Date | null | undefined

const cellToString = (cell: Cell): string => {
  if (cell === null || cell === undefined) {
    return ''
  }
  if (cell instanceof Date) {
    return cell.toISOString().slice(0, 10)
  }
  if (typeof cell === 'number') {
    return Number.isInteger(cell) ? cell.toFixed(0) : String(cell)
  }
  return String(cell)
}

const parseCsv = (text: string): string[][] => {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index]
    if (inQuotes) {
      if (char === '"') {
        if (text[index + 1] === '"') {
          field += '"'
          index += 1
        } else {
          inQuotes = false
        }
      } else {
        field += char
      }
      continue
    }
    if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else if (char === '\r') {
      if (text[index + 1] !== '\n') {
        row.push(field)
        rows.push(row)
        row = []
        field = ''
      }
    } else {
      field += char
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  return rows
}

const NAME_KEYS = ['name', 'sponsor', 'sponsor name', 'video', 'video name', 'contact', 'customer']
const PHONE_KEYS = ['phone', 'phone number', 'mobile', 'mobile number', 'whatsapp', 'number', 'contact number', 'to']
const BODY_KEYS = ['body', 'message', 'text', 'caption', 'placeholder', 'note']

const normalizeHeader = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

const findColumn = (headers: string[], keys: string[]): number =>
  headers.findIndex((header) => keys.some((key) => header === key || header.includes(key)))

const rowsToRaw = (rows: Cell[][]): RawContactRow[] => {
  const text = rows.map((row) => row.map(cellToString))
  const firstNonEmpty = text.find((row) => row.some((cell) => cell.trim() !== ''))
  if (!firstNonEmpty) {
    return []
  }

  const headers = firstNonEmpty.map(normalizeHeader)
  let nameIndex = findColumn(headers, NAME_KEYS)
  let phoneIndex = findColumn(headers, PHONE_KEYS)
  let bodyIndex = findColumn(headers, BODY_KEYS)
  const hasHeader = nameIndex >= 0 || phoneIndex >= 0

  if (!hasHeader) {
    nameIndex = 0
    phoneIndex = 1
    bodyIndex = 2
  } else {
    if (nameIndex < 0) nameIndex = 0
    if (phoneIndex < 0) phoneIndex = 1
    if (bodyIndex < 0) bodyIndex = -1
  }

  const dataRows = hasHeader ? text.slice(1) : text
  const result: RawContactRow[] = []
  for (const row of dataRows) {
    const name = (row[nameIndex] ?? '').trim()
    const phone = (row[phoneIndex] ?? '').trim()
    const body = bodyIndex >= 0 ? (row[bodyIndex] ?? '').trim() : ''
    if (!name && !phone) {
      continue
    }
    result.push({ name, phone, body })
  }
  return result
}

export const parseSpreadsheet = async (
  fileName: string,
  buffer: Buffer,
): Promise<RawContactRow[]> => {
  const extension = path.extname(fileName).toLowerCase()
  if (extension === '.csv' || extension === '.txt') {
    return rowsToRaw(parseCsv(buffer.toString('utf8')))
  }
  if (extension === '.xlsx' || extension === '.xlsm') {
    const rows = await readSheet(buffer)
    return rowsToRaw(rows)
  }
  if (extension === '.xls') {
    throw new Error('Legacy .xls files are not supported. Save the sheet as .xlsx or .csv.')
  }
  throw new Error('Unsupported file type. Upload an .xlsx or .csv file.')
}

export const buildContactImport = (
  fileName: string,
  rawRows: RawContactRow[],
  outputs: { label: string; fileName: string }[],
  options: { countryCode: string; existingPhones: Set<string> },
): ContactImportPreview => {
  const outputByKey = new Map<string, { label: string; fileName: string }>()
  for (const output of outputs) {
    outputByKey.set(normalizeContactName(output.label), output)
    const baseName = normalizeContactName(output.fileName.replace(/\.[^.]+$/, ''))
    if (baseName && !outputByKey.has(baseName)) {
      outputByKey.set(baseName, output)
    }
  }

  const seenPhones = new Set<string>()
  const usedOutputs = new Set<string>()
  const rows: ContactImportRow[] = []
  let matched = 0
  let unmatched = 0
  let duplicates = 0
  let invalid = 0

  rawRows.forEach((raw, index) => {
    const rawName = raw.name.trim()
    const nameKey = rawName ? normalizeContactName(rawName) : ''
    const phoneResult = normalizePhone(raw.phone, options.countryCode)
    const matchedOutput = [
      outputs[index],
      nameKey ? outputByKey.get(nameKey) : undefined,
    ].find((output) => output && !usedOutputs.has(output.fileName))
    const name = rawName || matchedOutput?.label || `Video ${index + 1}`
    const matchKey = normalizeContactName(name)
    if (matchedOutput) {
      usedOutputs.add(matchedOutput.fileName)
    }

    let issue: string | undefined
    if (phoneResult.error) {
      issue = phoneResult.error
    } else if (phoneResult.phone) {
      if (options.existingPhones.has(phoneResult.phone)) {
        issue = 'Phone number is already in the contact list.'
        duplicates += 1
      } else if (seenPhones.has(phoneResult.phone)) {
        issue = 'Duplicate phone number in this file.'
        duplicates += 1
      } else {
        seenPhones.add(phoneResult.phone)
      }
    }

    if (issue) {
      invalid += 1
    } else if (matchedOutput) {
      matched += 1
    } else {
      unmatched += 1
    }

    rows.push({
      name,
      phone: phoneResult.phone ?? raw.phone.trim(),
      body: raw.body || undefined,
      matchKey,
      matchedFileName: matchedOutput?.fileName,
      matchedLabel: matchedOutput?.label,
      issue,
    })
  })

  return {
    fileName,
    rows,
    total: rows.length,
    matched,
    unmatched,
    duplicates,
    invalid,
  }
}
