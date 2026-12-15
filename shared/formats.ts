import { createStartSegmentTailConfig } from './start-segment-tail'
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
    id: 'start-segment-tail',
    name: 'Start · Segment · Tail',
    description: 'Cut one base video into a shared start, per-segment middle and shared tail.',
    fields: [],
    theme: {
      background: '#1a0624',
      foreground: '#fff7fb',
      accent: '#ff4d8d',
      secondary: '#ffd76a',
      fontFamily: "'Segoe UI', 'Trebuchet MS', sans-serif",
      headingFontFamily: "'Segoe UI', 'Trebuchet MS', sans-serif",
    },
    defaultFormatProps: {},
    defaults: {
      opening: { title: 'Start · Segment · Tail', subtitle: 'One base video, many segments' },
      sponsor: { message: 'With gratitude' },
      closing: { title: 'Thank You', subtitle: 'We appreciate your support' },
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
  const normalizedId = formatId === 'deepdaan' ? 'start-segment-tail' : formatId
  return (
    FORMAT_META.find((format) => format.id === normalizedId) ??
    FORMAT_META[FORMAT_META.length - 1]
  )
}

export function createProjectFromFormat(name: string, formatId: string): Project {
  const meta = getFormatMeta(formatId)
  const now = nowIso()
  if (meta.id === 'start-segment-tail') {
    return {
      schemaVersion: PROJECT_SCHEMA_VERSION,
      kind: 'start-segment-tail',
      id: createId(),
      name: name.trim() || `Untitled ${meta.name}`,
      formatId: meta.id,
      fps: DEFAULT_FPS,
      width: DEFAULT_WIDTH,
      height: DEFAULT_HEIGHT,
      theme: { ...meta.theme },
      media: [],
      startSegmentTail: createStartSegmentTailConfig(DEFAULT_FPS),
      createdAt: now,
      updatedAt: now,
    }
  }
  return {
    schemaVersion: PROJECT_SCHEMA_VERSION,
    kind: 'segments',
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