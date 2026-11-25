import { anniversaryFormat } from './anniversary'
import { birthdayFormat } from './birthday'
import { customFormat } from './custom'
import { janmashtamiFormat } from './janmashtami'
import type { EventFormat } from './types'

const FORMATS: EventFormat[] = [
  birthdayFormat,
  anniversaryFormat,
  janmashtamiFormat,
  customFormat,
]

export function getEventFormat(formatId: string): EventFormat {
  return FORMATS.find((format) => format.id === formatId) ?? customFormat
}
