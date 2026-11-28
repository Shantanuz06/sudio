import { customFormat } from './custom'
import type { EventFormat } from './types'

const FORMATS: EventFormat[] = [
  customFormat,
]

export function getEventFormat(formatId: string): EventFormat {
  return FORMATS.find((format) => format.id === formatId) ?? customFormat
}
