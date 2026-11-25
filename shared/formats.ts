import {
  DEFAULT_FPS,
  DEFAULT_HEIGHT,
  DEFAULT_SEGMENT_DURATION_IN_FRAMES,
  DEFAULT_WIDTH,
  PROJECT_SCHEMA_VERSION,
  createId,
  nowIso,
  type EventFieldMeta,
  type Project,
  type SponsorSegment,
  type Theme,
} from './project'

export interface FormatDefaults {
  opening: { title: string; subtitle: string }
  sponsor: { message: string }
  closing: { title: string; subtitle: string }
}

export interface FormatMeta {
  id: string
  name: string
  description: string
  fields: EventFieldMeta[]
  theme: Theme
  defaultFormatProps: Record<string, string>
  defaults: FormatDefaults
}

const commonMessage = 'Thank you for being part of our celebration.'

export const FORMAT_META: FormatMeta[] = [
  {
    id: 'birthday',
    name: 'Birthday',
    description: 'Balloons, confetti and bright accents for birthday greetings.',
    fields: [
      { key: 'celebrantName', label: 'Birthday person', type: 'text', placeholder: 'Name' },
      { key: 'age', label: 'Age', type: 'text', placeholder: 'Turning age' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'message', label: 'Birthday wish', type: 'textarea', placeholder: 'Write a short wish' },
    ],
    theme: {
      background: '#1a0b2e',
      foreground: '#fff7fb',
      accent: '#ff7ab6',
      secondary: '#ffd166',
      fontFamily: "'Trebuchet MS', 'Segoe UI', sans-serif",
      headingFontFamily: "'Georgia', 'Times New Roman', serif",
    },
    defaultFormatProps: {
      celebrantName: '',
      age: '',
      date: '',
      message: '',
    },
    defaults: {
      opening: { title: 'Happy Birthday', subtitle: 'A celebration of someone special' },
      sponsor: { message: commonMessage },
      closing: { title: 'Thank You', subtitle: 'With love and gratitude' },
    },
  },
  {
    id: 'anniversary',
    name: 'Anniversary',
    description: 'Warm gold tones and elegant typography for anniversaries.',
    fields: [
      { key: 'coupleNames', label: 'Names', type: 'text', placeholder: 'Names' },
      { key: 'years', label: 'Years together', type: 'text', placeholder: 'Years' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'message', label: 'Message', type: 'textarea', placeholder: 'Write a short message' },
    ],
    theme: {
      background: '#2a0a12',
      foreground: '#fff6e6',
      accent: '#d4af37',
      secondary: '#e8b4b8',
      fontFamily: "'Segoe UI', 'Trebuchet MS', sans-serif",
      headingFontFamily: "'Georgia', 'Times New Roman', serif",
    },
    defaultFormatProps: {
      coupleNames: '',
      years: '',
      date: '',
      message: '',
    },
    defaults: {
      opening: { title: 'Happy Anniversary', subtitle: 'Celebrating a journey of love' },
      sponsor: { message: commonMessage },
      closing: { title: 'Thank You', subtitle: 'Here is to many more years together' },
    },
  },
  {
    id: 'janmashtami',
    name: 'Janmashtami',
    description: 'Deep blue, gold and peacock-inspired celebration styling.',
    fields: [
      { key: 'greeting', label: 'Greeting', type: 'text', placeholder: 'Greeting' },
      { key: 'templeName', label: 'Temple or group', type: 'text', placeholder: 'Temple or group' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'message', label: 'Message', type: 'textarea', placeholder: 'Write a short message' },
    ],
    theme: {
      background: '#071a3a',
      foreground: '#fef7e0',
      accent: '#ffb703',
      secondary: '#4cc9f0',
      fontFamily: "'Segoe UI', 'Trebuchet MS', sans-serif",
      headingFontFamily: "'Georgia', 'Times New Roman', serif",
    },
    defaultFormatProps: {
      greeting: '',
      templeName: '',
      date: '',
      message: '',
    },
    defaults: {
      opening: { title: 'Happy Janmashtami', subtitle: 'Celebrating the birth of Lord Krishna' },
      sponsor: { message: commonMessage },
      closing: { title: 'Thank You', subtitle: 'Jai Shri Krishna' },
    },
  },
  {
    id: 'custom',
    name: 'Custom Event',
    description: 'A neutral theme for any other occasion.',
    fields: [
      { key: 'title', label: 'Event title', type: 'text', placeholder: 'Event title' },
      { key: 'subtitle', label: 'Subtitle', type: 'text', placeholder: 'Subtitle' },
      { key: 'date', label: 'Date', type: 'date' },
      { key: 'message', label: 'Message', type: 'textarea', placeholder: 'Write a short message' },
    ],
    theme: {
      background: '#101418',
      foreground: '#f5f7fa',
      accent: '#6ee7b7',
      secondary: '#93c5fd',
      fontFamily: "'Segoe UI', 'Trebuchet MS', sans-serif",
      headingFontFamily: "'Georgia', 'Times New Roman', serif",
    },
    defaultFormatProps: {
      title: '',
      subtitle: '',
      date: '',
      message: '',
    },
    defaults: {
      opening: { title: 'A Special Celebration', subtitle: 'Together we celebrate' },
      sponsor: { message: commonMessage },
      closing: { title: 'Thank You', subtitle: 'We appreciate your support' },
    },
  },
]

export function getFormatMeta(formatId: string): FormatMeta {
  return FORMAT_META.find((format) => format.id === formatId) ?? FORMAT_META[FORMAT_META.length - 1]
}

export function createProjectFromFormat(name: string, formatId: string): Project {
  const meta = getFormatMeta(formatId)
  const now = nowIso()
  return {
    schemaVersion: PROJECT_SCHEMA_VERSION,
    id: createId(),
    name: name.trim() || `Untitled ${meta.name}`,
    formatId: meta.id,
    fps: DEFAULT_FPS,
    width: DEFAULT_WIDTH,
    height: DEFAULT_HEIGHT,
    theme: { ...meta.theme },
    formatProps: { ...meta.defaultFormatProps },
    opening: {
      id: createId(),
      type: 'opening',
      label: 'Common opening',
      title: meta.defaults.opening.title,
      subtitle: meta.defaults.opening.subtitle,
      durationInFrames: DEFAULT_SEGMENT_DURATION_IN_FRAMES,
      overlays: [],
      transitionOut: { type: 'fade', durationInFrames: 15 },
    },
    sponsors: [],
    closing: {
      id: createId(),
      type: 'closing',
      label: 'Common closing',
      title: meta.defaults.closing.title,
      subtitle: meta.defaults.closing.subtitle,
      durationInFrames: DEFAULT_SEGMENT_DURATION_IN_FRAMES,
      overlays: [],
      transitionIn: { type: 'fade', durationInFrames: 15 },
    },
    media: [],
    createdAt: now,
    updatedAt: now,
  }
}

export function createSponsorSegment(formatId: string, index: number): SponsorSegment {
  const meta = getFormatMeta(formatId)
  return {
    id: createId(),
    type: 'sponsor',
    label: `Sponsor ${index + 1}`,
    sponsorName: `Sponsor ${index + 1}`,
    message: meta.defaults.sponsor.message,
    durationInFrames: DEFAULT_SEGMENT_DURATION_IN_FRAMES,
    overlays: [],
    transitionIn: { type: 'fade', durationInFrames: 10 },
    transitionOut: { type: 'fade', durationInFrames: 10 },
  }
}
