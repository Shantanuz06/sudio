export type Id = string
export type MediaKind = 'video' | 'image' | 'audio'

export const PROJECT_SCHEMA_VERSION = 2
export const DEFAULT_FPS = 30
export const DEFAULT_WIDTH = 1920
export const DEFAULT_HEIGHT = 1080
export const DEFAULT_SEGMENT_DURATION_IN_FRAMES = 150

export interface MediaAsset {
  id: Id
  kind: MediaKind
  fileName: string
  url: string
  mimeType: string
  sizeBytes: number
  durationInSeconds?: number
  width?: number
  height?: number
  hasAudio?: boolean
  createdAt: string
}

export interface Trim {
  startFrame: number
  endFrame: number
}

export interface VideoRef {
  mediaId: Id
  trim: Trim
  muted?: boolean
  fit?: 'cover' | 'contain'
  volume?: number
  playbackRate?: number
}

export interface AudioRef {
  mediaId: Id
  trim?: Trim
  volume: number
  loop?: boolean
}

export type TransitionType = 'none' | 'fade'

export interface Transition {
  type: TransitionType
  durationInFrames: number
}

export type OverlayKind = 'text' | 'image' | 'logo'

export interface OverlayTiming {
  startFrame: number
  endFrame: number
}

export interface OverlayAnimation {
  in: 'none' | 'fade' | 'slideUp'
  out: 'none' | 'fade' | 'slideDown'
  durationInFrames: number
}

export interface Overlay {
  id: Id
  kind: OverlayKind
  name: string
  mediaId?: Id
  text?: string
  fontFamily?: string
  fontSizePx?: number
  fontWeight?: number
  color?: string
  textAlign?: 'left' | 'center' | 'right'
  x: number
  y: number
  width?: number
  height?: number
  rotation?: number
  opacity?: number
  zIndex?: number
  timing?: OverlayTiming
  animation?: OverlayAnimation
}

export interface SegmentBase {
  id: Id
  label: string
  video?: VideoRef
  audio?: AudioRef
  durationInFrames?: number
  backgroundMediaId?: Id
  backgroundColor?: string
  overlays: Overlay[]
  transitionIn?: Transition
  transitionOut?: Transition
}

export interface OpeningSegment extends SegmentBase {
  type: 'opening'
  title: string
  subtitle: string
}

export interface SponsorSegment extends SegmentBase {
  type: 'sponsor'
  sponsorName: string
  message: string
  tagline?: string
}

export interface ClosingSegment extends SegmentBase {
  type: 'closing'
  title: string
  subtitle: string
}

export type Segment = OpeningSegment | SponsorSegment | ClosingSegment

export interface Theme {
  background: string
  foreground: string
  accent: string
  secondary: string
  fontFamily: string
  headingFontFamily: string
}

export type ProjectKind = 'segments' | 'start-segment-tail'

export interface ProjectBase {
  schemaVersion: 2
  id: Id
  name: string
  formatId: string
  fps: number
  width: number
  height: number
  theme: Theme
  media: MediaAsset[]
  createdAt: string
  updatedAt: string
}

export interface SegmentProject extends ProjectBase {
  kind: 'segments'
  formatProps: Record<string, string>
  opening: OpeningSegment
  sponsors: SponsorSegment[]
  closing: ClosingSegment
}

export interface StartSegmentTailRange {
  startFrame: number
  endFrame: number
}

export interface StartSegmentTailPhotoHold extends StartSegmentTailRange {
  id: Id
  mediaId?: Id
  cardName: string
}

export interface StartSegmentTailMediaInsert {
  id: Id
  mediaId?: Id
  startFrame: number
  durationInFrames: number
}

export interface StartSegmentTailAudioTrim {
  startFrame: number
  endFrame: number
}

export interface StartSegmentTailAudio {
  mediaId?: Id
  trim?: StartSegmentTailAudioTrim
  volume: number
}

export interface StartSegmentTailBackgroundMusic {
  mediaId?: Id
  volume: number
  loop: boolean
}

export interface StartSegmentTailSponsor {
  id: Id
  name: string
  segment: StartSegmentTailRange
  photoHolds: StartSegmentTailPhotoHold[]
  plain?: boolean
  draft?: boolean
  muteBaseAudio?: boolean
  audio?: StartSegmentTailAudio
}

export interface StartSegmentTailConfig {
  baseVideoMediaId?: Id
  head: StartSegmentTailRange
  tail: StartSegmentTailRange
  headMedia: StartSegmentTailMediaInsert[]
  tailMedia: StartSegmentTailMediaInsert[]
  logoMediaId?: Id
  cardBackgroundMediaId?: Id
  cardLabel: string
  backgroundMusic: StartSegmentTailBackgroundMusic
  voice: { mediaId?: Id; volume: number }
  sponsors: StartSegmentTailSponsor[]
}

export interface StartSegmentTailProject extends ProjectBase {
  kind: 'start-segment-tail'
  startSegmentTail: StartSegmentTailConfig
}

export type Project = SegmentProject | StartSegmentTailProject

export function isStartSegmentTailProject(project: Project | null | undefined): project is StartSegmentTailProject {
  return Boolean(project && project.kind === 'start-segment-tail')
}

export function isSegmentProject(project: Project | null | undefined): project is SegmentProject {
  return Boolean(project && project.kind === 'segments')
}

export interface EventFieldMeta {
  key: string
  label: string
  type: 'text' | 'textarea' | 'date'
  placeholder?: string
  required?: boolean
}

export const createId = (): string => {
  const cryptoApi = globalThis.crypto
  if (typeof cryptoApi?.randomUUID === 'function') {
    return cryptoApi.randomUUID()
  }

  const bytes = new Uint8Array(16)
  if (cryptoApi && typeof cryptoApi.getRandomValues === 'function') {
    cryptoApi.getRandomValues(bytes)
  } else {
    for (let index = 0; index < bytes.length; index += 1) {
      bytes[index] = Math.floor(Math.random() * 256)
    }
  }

  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80

  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export const nowIso = (): string => new Date().toISOString()

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value)
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

export function getMediaById(project: Project, mediaId: string | undefined): MediaAsset | undefined {
  if (!mediaId) {
    return undefined
  }
  return project.media.find((media) => media.id === mediaId)
}

export interface RenderDimensions {
  width: number
  height: number
}

function getVideoDimensions(
  project: Project,
  mediaId: string | undefined,
): RenderDimensions | undefined {
  const media = getMediaById(project, mediaId)
  if (!media || media.kind !== 'video') {
    return undefined
  }
  if (
    !Number.isFinite(media.width) ||
    !Number.isFinite(media.height) ||
    !media.width ||
    !media.height
  ) {
    return undefined
  }
  return { width: Math.round(media.width), height: Math.round(media.height) }
}

export function getProjectRenderDimensions(
  project: Project,
  sponsorId?: Id,
): RenderDimensions {
  if (project.kind === 'start-segment-tail') {
    return (
      getVideoDimensions(project, project.startSegmentTail.baseVideoMediaId) ?? {
        width: project.width,
        height: project.height,
      }
    )
  }

  const sponsor = sponsorId
    ? project.sponsors.find((item) => item.id === sponsorId)
    : undefined
  const segments: Segment[] = sponsor
    ? [sponsor, project.opening, project.closing]
    : [project.opening, ...project.sponsors, project.closing]

  for (const segment of segments) {
    const dimensions = getVideoDimensions(project, segment.video?.mediaId)
    if (dimensions) {
      return dimensions
    }
  }

  return { width: project.width, height: project.height }
}

export function getMediaMaxFrames(media: MediaAsset | undefined, fps: number): number | undefined {
  if (!media || media.durationInSeconds === undefined) {
    return undefined
  }
  return Math.max(1, Math.ceil(media.durationInSeconds * fps))
}

export function getSegmentSourceDurationInFrames(segment: Segment, fallback: number): number {
  if (segment.video) {
    return Math.max(1, Math.round(segment.video.trim.endFrame - segment.video.trim.startFrame))
  }
  return Math.max(1, Math.round(segment.durationInFrames ?? fallback))
}

export interface ValidationResult {
  valid: boolean
  errors: string[]
}

function validateTrim(
  label: string,
  trim: Trim | undefined,
  maxFrames: number | undefined,
  errors: string[],
): void {
  if (!trim) {
    return
  }
  if (!Number.isInteger(trim.startFrame) || !Number.isInteger(trim.endFrame)) {
    errors.push(`${label}: trim frames must be whole numbers`)
    return
  }
  if (trim.startFrame < 0) {
    errors.push(`${label}: start frame cannot be negative`)
  }
  if (trim.endFrame <= trim.startFrame) {
    errors.push(`${label}: end frame must be after start frame`)
  }
  if (maxFrames !== undefined && trim.endFrame > maxFrames) {
    errors.push(`${label}: end frame is beyond the source duration (${maxFrames} frames)`)
  }
}

function validateSegment(project: SegmentProject, segment: Segment, errors: string[]): void {
  const prefix = `${segment.type}${segment.type === 'sponsor' ? ` "${segment.sponsorName || segment.label}"` : ''}`
  if (!segment.id) {
    errors.push(`${prefix}: missing id`)
  }
  if (segment.video) {
    const media = getMediaById(project, segment.video.mediaId)
    if (!media || media.kind !== 'video') {
      errors.push(`${prefix}: source video is missing`)
    } else {
      validateTrim(prefix, segment.video.trim, getMediaMaxFrames(media, project.fps), errors)
    }
  } else if (segment.durationInFrames !== undefined && segment.durationInFrames <= 0) {
    errors.push(`${prefix}: duration must be greater than zero`)
  }

  if (segment.backgroundMediaId) {
    const media = getMediaById(project, segment.backgroundMediaId)
    if (!media || media.kind !== 'image') {
      errors.push(`${prefix}: background image is missing`)
    }
  }

  if (segment.audio) {
    const media = getMediaById(project, segment.audio.mediaId)
    if (!media || media.kind !== 'audio') {
      errors.push(`${prefix}: audio track is missing`)
    } else {
      validateTrim(`${prefix} audio`, segment.audio.trim, getMediaMaxFrames(media, project.fps), errors)
    }
  }

  for (const overlay of segment.overlays) {
    if (!overlay.id || !overlay.kind) {
      errors.push(`${prefix}: overlay is incomplete`)
      continue
    }
    if (overlay.kind === 'text' && !overlay.text) {
      errors.push(`${prefix}: text overlay "${overlay.name}" has no text`)
    }
    if ((overlay.kind === 'image' || overlay.kind === 'logo') && !overlay.mediaId) {
      errors.push(`${prefix}: ${overlay.kind} overlay "${overlay.name}" has no image`)
    }
    if (overlay.mediaId) {
      const media = getMediaById(project, overlay.mediaId)
      if (!media || media.kind !== 'image') {
        errors.push(`${prefix}: image for overlay "${overlay.name}" is missing`)
      }
    }
    if (!isFiniteNumber(overlay.x) || !isFiniteNumber(overlay.y)) {
      errors.push(`${prefix}: overlay "${overlay.name}" has an invalid position`)
    }
  }
}

export function validateProject(project: Project | null | undefined): ValidationResult {
  const errors: string[] = []
  if (!project) {
    return { valid: false, errors: ['Project is missing'] }
  }
  if (project.schemaVersion !== PROJECT_SCHEMA_VERSION) {
    errors.push('Unsupported project schema version')
  }
  if (!project.id || !project.name.trim()) {
    errors.push('Project id and name are required')
  }
  if (!Number.isFinite(project.fps) || project.fps <= 0) {
    errors.push('Project fps must be greater than zero')
  }
  if (!Number.isInteger(project.width) || !Number.isInteger(project.height) || project.width <= 0 || project.height <= 0) {
    errors.push('Project dimensions must be positive whole numbers')
  }
  if (!project.formatId) {
    errors.push('Event format is required')
  }

  const mediaIds = new Set<string>()
  for (const media of project.media) {
    if (mediaIds.has(media.id)) {
      errors.push(`Duplicate media id: ${media.id}`)
    }
    mediaIds.add(media.id)
    if (!media.url) {
      errors.push(`Media "${media.fileName}" has no URL`)
    }
  }

  if (project.kind === 'segments') {
    const segmentIds = new Set<string>()
    const allSegments: Segment[] = [project.opening, ...project.sponsors, project.closing]
    for (const segment of allSegments) {
      if (segmentIds.has(segment.id)) {
        errors.push(`Duplicate segment id: ${segment.id}`)
      }
      segmentIds.add(segment.id)
      validateSegment(project, segment, errors)
    }
  }

  return { valid: errors.length === 0, errors }
}
