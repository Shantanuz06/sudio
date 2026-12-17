import {
  DEFAULT_FPS,
  DEFAULT_SEGMENT_DURATION_IN_FRAMES,
  createId,
  getMediaById,
  getMediaMaxFrames,
  isFiniteNumber,
  type StartSegmentTailAudio,
  type StartSegmentTailConfig,
  type StartSegmentTailMediaInsert,
  type StartSegmentTailPhotoHold,
  type StartSegmentTailProject,
  type StartSegmentTailRange,
  type StartSegmentTailSponsor,
  type Id,
  type MediaAsset,
  type ValidationResult,
} from './project'

export interface StartSegmentTailIssue {
  severity: 'fatal' | 'warning'
  message: string
}

export interface StartSegmentTailTimelineItem {
  id: string
  kind: 'head' | 'footage' | 'card' | 'tail'
  startFrame: number
  durationInFrames: number
  sourceStartFrame: number
  hold?: StartSegmentTailPhotoHold
}

export function createStartSegmentTailConfig(fps = DEFAULT_FPS): StartSegmentTailConfig {
  return {
    head: { startFrame: 0, endFrame: 8 * fps },
    tail: { startFrame: 0, endFrame: 8 * fps },
    headMedia: [],
    tailMedia: [],
    cardLabel: 'Start · Segment · Tail',
    backgroundMusic: { volume: 0.12, loop: true },
    voice: { volume: 1 },
    sponsors: [],
  }
}

export function createStartSegmentTailSponsor(index: number, fps = DEFAULT_FPS): StartSegmentTailSponsor {
  const startFrame = index * 5 * fps
  return {
    id: createId(),
    name: `Sponsor ${index + 1}`,
    segment: {
      startFrame,
      endFrame: startFrame + DEFAULT_SEGMENT_DURATION_IN_FRAMES,
    },
    photoHolds: [],
  }
}

export function createStartSegmentTailPhotoHold(
  segment: StartSegmentTailRange,
  fps = DEFAULT_FPS,
): StartSegmentTailPhotoHold {
  const startFrame = Math.max(0, segment.startFrame)
  const endFrame = Math.min(
    Math.max(startFrame + 1, segment.endFrame),
    startFrame + 3 * fps,
  )
  return {
    id: createId(),
    cardName: '',
    startFrame,
    endFrame: Math.max(startFrame + 1, endFrame),
  }
}

export function parseTimeInput(value: string): number | null {
  const trimmed = value.trim()
  if (trimmed === '') {
    return null
  }
  if (!trimmed.includes(':')) {
    const seconds = Number(trimmed)
    return Number.isFinite(seconds) ? seconds : null
  }
  const parts = trimmed.split(':').map((part) => part.trim())
  if (parts.some((part) => part === '' || Number.isNaN(Number(part)))) {
    return null
  }
  let seconds = 0
  for (const part of parts) {
    seconds = seconds * 60 + Number(part)
  }
  return Number.isFinite(seconds) ? seconds : null
}

export function formatTimeInput(frames: number, fps: number): string {
  const seconds = Math.max(0, frames / fps)
  return Number(seconds.toFixed(2)).toString()
}

export function sanitizeFileName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

export function getStartSegmentTailSponsors(project: StartSegmentTailProject): StartSegmentTailSponsor[] {
  return project.startSegmentTail.sponsors.filter((sponsor) => !sponsor.draft)
}

export function getSelectedStartSegmentTailSponsor(
  project: StartSegmentTailProject,
  sponsorId?: Id,
): StartSegmentTailSponsor | undefined {
  const sponsors = getStartSegmentTailSponsors(project)
  return sponsors.find((sponsor) => sponsor.id === sponsorId) ?? sponsors[0]
}

function validHolds(sponsor: StartSegmentTailSponsor): StartSegmentTailPhotoHold[] {
  if (sponsor.plain) {
    return []
  }
  return sponsor.photoHolds
    .filter(
      (hold) =>
        isFiniteNumber(hold.startFrame) &&
        isFiniteNumber(hold.endFrame) &&
        hold.endFrame > hold.startFrame &&
        hold.startFrame >= sponsor.segment.startFrame &&
        hold.endFrame <= sponsor.segment.endFrame,
    )
    .sort((a, b) => a.startFrame - b.startFrame)
}

function footprint(
  id: string,
  kind: StartSegmentTailTimelineItem['kind'],
  sourceStartFrame: number,
  durationInFrames: number,
): StartSegmentTailTimelineItem | null {
  if (durationInFrames <= 0) {
    return null
  }
  return { id, kind, startFrame: 0, durationInFrames, sourceStartFrame }
}

export function buildStartSegmentTailTimeline(
  project: StartSegmentTailProject,
  sponsorId?: Id,
): StartSegmentTailTimelineItem[] {
  const sponsor = getSelectedStartSegmentTailSponsor(project, sponsorId)
  if (!sponsor) {
    return []
  }
  const { head, tail } = project.startSegmentTail
  const items: StartSegmentTailTimelineItem[] = []

  const add = (item: StartSegmentTailTimelineItem | null) => {
    if (!item) {
      return
    }
    item.startFrame = items.reduce((total, entry) => total + entry.durationInFrames, 0)
    items.push(item)
  }

  add(
    footprint(
      `${sponsor.id}-head`,
      'head',
      head.startFrame,
      head.endFrame - head.startFrame,
    ),
  )

  const holds = validHolds(sponsor)
  if (holds.length === 0) {
    add(
      footprint(
        `${sponsor.id}-mid`,
        'footage',
        sponsor.segment.startFrame,
        sponsor.segment.endFrame - sponsor.segment.startFrame,
      ),
    )
  } else {
    let cursor = sponsor.segment.startFrame
    let index = 0
    for (const hold of holds) {
      add(
        footprint(
          `${sponsor.id}-footage-${index}`,
          'footage',
          cursor,
          hold.startFrame - cursor,
        ),
      )
      add({
        id: `${sponsor.id}-card-${hold.id}`,
        kind: 'card',
        startFrame: 0,
        durationInFrames: hold.endFrame - hold.startFrame,
        sourceStartFrame: hold.startFrame,
        hold,
      })
      cursor = hold.endFrame
      index += 1
    }
    add(
      footprint(
        `${sponsor.id}-footage-${index}`,
        'footage',
        cursor,
        sponsor.segment.endFrame - cursor,
      ),
    )
  }

  add(
    footprint(
      `${sponsor.id}-tail`,
      'tail',
      tail.startFrame,
      tail.endFrame - tail.startFrame,
    ),
  )

  return items
}

export function getStartSegmentTailDurationInFrames(
  project: StartSegmentTailProject,
  sponsorId?: Id,
): number {
  return buildStartSegmentTailTimeline(project, sponsorId).reduce(
    (total, item) => total + item.durationInFrames,
    0,
  )
}

export function resolveStartSegmentTailVoice(
  project: StartSegmentTailProject,
  sponsor: StartSegmentTailSponsor,
): { media: MediaAsset; trim?: StartSegmentTailAudio['trim']; volume: number } | null {
  const own = sponsor.audio
  const mediaId = own?.mediaId ?? project.startSegmentTail.voice.mediaId
  const media = getMediaById(project, mediaId)
  if (!media) {
    return null
  }
  return {
    media,
    trim: own?.trim,
    volume: own?.volume ?? project.startSegmentTail.voice.volume,
  }
}

export interface ResolvedStartSegmentTailMediaInsert {
  id: Id
  scope: 'head' | 'tail'
  media: MediaAsset
  startFrame: number
  durationInFrames: number
}

export function getStartSegmentTailMediaInserts(
  project: StartSegmentTailProject,
  scope: 'head' | 'tail',
): ResolvedStartSegmentTailMediaInsert[] {
  const config = project.startSegmentTail
  const range = scope === 'head' ? config.head : config.tail
  const spanFrames = range.endFrame - range.startFrame
  if (!isFiniteNumber(spanFrames) || spanFrames <= 0) {
    return []
  }
  const inserts = (scope === 'head' ? config.headMedia : config.tailMedia) ?? []
  const resolved: ResolvedStartSegmentTailMediaInsert[] = []
  for (const insert of inserts) {
    if (!insert || !isFiniteNumber(insert.startFrame) || !isFiniteNumber(insert.durationInFrames)) {
      continue
    }
    const media = getMediaById(project, insert.mediaId)
    if (!media || (media.kind !== 'image' && media.kind !== 'video')) {
      continue
    }
    const startFrame = Math.max(0, Math.floor(insert.startFrame))
    if (startFrame >= spanFrames) {
      continue
    }
    const mediaFrames = media.kind === 'video' ? getMediaMaxFrames(media, project.fps) : undefined
    const maxDuration = Math.min(spanFrames - startFrame, mediaFrames ?? Number.POSITIVE_INFINITY)
    const durationInFrames = Math.min(Math.floor(insert.durationInFrames), maxDuration)
    if (!isFiniteNumber(durationInFrames) || durationInFrames <= 0) {
      continue
    }
    resolved.push({
      id: insert.id,
      scope,
      media,
      startFrame,
      durationInFrames,
    })
  }
  return resolved.sort((a, b) => a.startFrame - b.startFrame)
}

function rangeIssue(
  label: string,
  range: StartSegmentTailRange,
  maxFrames: number | undefined,
  fps: number,
): string | null {
  if (!isFiniteNumber(range.startFrame) || !isFiniteNumber(range.endFrame)) {
    return `${label} needs valid start and end times.`
  }
  if (range.startFrame < 0) {
    return `${label} cannot start before 0.`
  }
  if (range.endFrame <= range.startFrame) {
    return `${label} must end after it starts.`
  }
  if (maxFrames !== undefined && range.endFrame > maxFrames) {
    return `${label} ends after the base video (${(maxFrames / fps).toFixed(1)}s available).`
  }
  return null
}

function refIssue(
  project: StartSegmentTailProject,
  mediaId: Id | undefined,
  kind: MediaAsset['kind'],
  label: string,
): string | null {
  if (!mediaId) {
    return null
  }
  const media = getMediaById(project, mediaId)
  if (!media) {
    return `${label} is missing from the media library.`
  }
  if (media.kind !== kind) {
    return `${label} must be a ${kind} file.`
  }
  return null
}

function visualRefIssue(
  project: StartSegmentTailProject,
  mediaId: Id | undefined,
  label: string,
): string | null {
  if (!mediaId) {
    return `${label} needs an image or video.`
  }
  const media = getMediaById(project, mediaId)
  if (!media) {
    return `${label} is missing from the media library.`
  }
  if (media.kind !== 'image' && media.kind !== 'video') {
    return `${label} must be an image or video.`
  }
  return null
}

function mediaInsertIssues(
  project: StartSegmentTailProject,
  inserts: StartSegmentTailMediaInsert[] | undefined,
  label: string,
  clipSpanFrames: number | undefined,
): string[] {
  const issues: string[] = []
  const entries = Array.isArray(inserts) ? inserts : []
  const ids = new Set<string>()
  const timed: Array<{ start: number; end: number; label: string }> = []

  entries.forEach((insert, index) => {
    const itemLabel = `${label} item ${index + 1}`
    if (!insert || typeof insert !== 'object') {
      issues.push(`${itemLabel} is invalid.`)
      return
    }
    if (!insert.id) {
      issues.push(`${itemLabel} is missing an id.`)
    } else if (ids.has(insert.id)) {
      issues.push(`${itemLabel} has a duplicate id.`)
    } else {
      ids.add(insert.id)
    }

    const mediaIssue = visualRefIssue(project, insert.mediaId, itemLabel)
    if (mediaIssue) {
      issues.push(mediaIssue)
    }

    if (!isFiniteNumber(insert.startFrame) || !Number.isInteger(insert.startFrame)) {
      issues.push(`${itemLabel} start must be a whole frame.`)
    } else if (insert.startFrame < 0) {
      issues.push(`${itemLabel} cannot start before 0.`)
    }
    if (
      !isFiniteNumber(insert.durationInFrames) ||
      !Number.isInteger(insert.durationInFrames)
    ) {
      issues.push(`${itemLabel} duration must be a whole number of frames.`)
    } else if (insert.durationInFrames <= 0) {
      issues.push(`${itemLabel} duration must be greater than zero.`)
    }

    if (
      isFiniteNumber(insert.startFrame) &&
      isFiniteNumber(insert.durationInFrames) &&
      insert.startFrame >= 0 &&
      insert.durationInFrames > 0
    ) {
      const endFrame = insert.startFrame + insert.durationInFrames
      if (clipSpanFrames !== undefined && endFrame > clipSpanFrames) {
        issues.push(
          `${itemLabel} must finish inside the ${label.toLowerCase()} clip (${(clipSpanFrames / project.fps).toFixed(2)}s available).`,
        )
      }
      const media = insert.mediaId ? getMediaById(project, insert.mediaId) : undefined
      if (media?.kind === 'video') {
        const mediaFrames = getMediaMaxFrames(media, project.fps)
        if (mediaFrames !== undefined && insert.durationInFrames > mediaFrames) {
          issues.push(
            `${itemLabel} is longer than the selected video (${(mediaFrames / project.fps).toFixed(2)}s available).`,
          )
        }
      }
      timed.push({ start: insert.startFrame, end: endFrame, label: itemLabel })
    }
  })

  timed.sort((a, b) => a.start - b.start || a.end - b.end)
  for (let index = 1; index < timed.length; index += 1) {
    const previous = timed[index - 1]
    const current = timed[index]
    if (current.start < previous.end) {
      issues.push(`${current.label} overlaps ${previous.label}.`)
    }
  }
  return issues
}

export function getStartSegmentTailIssues(
  project: StartSegmentTailProject,
  options: { forRender?: boolean } = {},
): StartSegmentTailIssue[] {
  const forRender = options.forRender ?? false
  const issues: StartSegmentTailIssue[] = []
  const { startSegmentTail } = project
  const base = getMediaById(project, startSegmentTail.baseVideoMediaId)
  const maxFrames = base ? getMediaMaxFrames(base, project.fps) : undefined

  if (!base) {
    issues.push({
      severity: forRender ? 'fatal' : 'warning',
      message: 'Choose the base video. Every sponsor video is cut from this one file.',
    })
  } else if (base.kind !== 'video') {
    issues.push({ severity: 'fatal', message: 'The base video must be a video file.' })
  }

  const headIssue = rangeIssue('The shared head', startSegmentTail.head, maxFrames, project.fps)
  if (headIssue) {
    issues.push({ severity: 'fatal', message: headIssue })
  }
  const tailIssue = rangeIssue('The shared tail', startSegmentTail.tail, maxFrames, project.fps)
  if (tailIssue) {
    issues.push({ severity: 'fatal', message: tailIssue })
  }

  const headSpan = startSegmentTail.head.endFrame - startSegmentTail.head.startFrame
  const tailSpan = startSegmentTail.tail.endFrame - startSegmentTail.tail.startFrame
  for (const message of mediaInsertIssues(
    project,
    startSegmentTail.headMedia,
    'Head media',
    !headIssue && headSpan > 0 ? headSpan : undefined,
  )) {
    issues.push({ severity: 'fatal', message })
  }
  for (const message of mediaInsertIssues(
    project,
    startSegmentTail.tailMedia,
    'Tail media',
    !tailIssue && tailSpan > 0 ? tailSpan : undefined,
  )) {
    issues.push({ severity: 'fatal', message })
  }

  const logoIssue = refIssue(project, startSegmentTail.logoMediaId, 'image', 'The logo')
  if (logoIssue) {
    issues.push({ severity: 'fatal', message: logoIssue })
  }
  const cardBgIssue = refIssue(
    project,
    startSegmentTail.cardBackgroundMediaId,
    'video',
    'The card background',
  )
  if (cardBgIssue) {
    issues.push({ severity: 'fatal', message: cardBgIssue })
  }
  const musicIssue = refIssue(
    project,
    startSegmentTail.backgroundMusic.mediaId,
    'audio',
    'The background music',
  )
  if (musicIssue) {
    issues.push({ severity: 'fatal', message: musicIssue })
  }
  const sharedVoiceIssue = refIssue(
    project,
    startSegmentTail.voice.mediaId,
    'audio',
    'The shared voice track',
  )
  if (sharedVoiceIssue) {
    issues.push({ severity: 'fatal', message: sharedVoiceIssue })
  }

  const activeSponsors = startSegmentTail.sponsors.filter((sponsor) => !sponsor.draft)
  if (activeSponsors.length === 0) {
    issues.push({
      severity: forRender ? 'fatal' : 'warning',
      message: 'Add at least one sponsor. Draft sponsors are skipped.',
    })
  }

  let previousEnd: number | undefined
  startSegmentTail.sponsors.forEach((sponsor, index) => {
    if (sponsor.draft) {
      return
    }
    const who = sponsor.name.trim() ? `"${sponsor.name}"` : `Sponsor ${index + 1}`

    const segmentIssue = rangeIssue(
      `${who}: the sponsor video part`,
      sponsor.segment,
      maxFrames,
      project.fps,
    )
    if (segmentIssue) {
      issues.push({ severity: 'fatal', message: segmentIssue })
    }

    if (previousEnd !== undefined && isFiniteNumber(sponsor.segment.startFrame)) {
      if (sponsor.segment.startFrame < previousEnd - 0.001) {
        issues.push({
          severity: 'warning',
          message: `${who} overlaps the previous sponsor. The same footage may appear twice.`,
        })
      } else if (sponsor.segment.startFrame > previousEnd + 0.05) {
        issues.push({
          severity: 'warning',
          message: `${who} starts after the previous sponsor ends. The gap is skipped.`,
        })
      }
    }
    previousEnd = sponsor.segment.endFrame

    if (sponsor.plain && sponsor.photoHolds.length > 0) {
      issues.push({
        severity: 'warning',
        message: `${who} is marked plain, so its photo cards are ignored.`,
      })
    }

    if (!sponsor.plain) {
      const sorted = [...sponsor.photoHolds].sort(
        (a, b) => a.startFrame - b.startFrame,
      )
      sorted.forEach((hold, holdIndex) => {
        const card = `${who} photo card ${holdIndex + 1}`
        if (!hold.cardName.trim()) {
          issues.push({
            severity: forRender ? 'fatal' : 'warning',
            message: `${card} needs a name to show on screen.`,
          })
        }
        if (
          !isFiniteNumber(hold.startFrame) ||
          !isFiniteNumber(hold.endFrame) ||
          hold.endFrame <= hold.startFrame
        ) {
          issues.push({
            severity: 'fatal',
            message: `${card} needs a valid start and end time.`,
          })
        } else if (
          hold.startFrame < sponsor.segment.startFrame - 0.001 ||
          hold.endFrame > sponsor.segment.endFrame + 0.001
        ) {
          issues.push({
            severity: 'fatal',
            message: `${card} must stay inside the sponsor's video part.`,
          })
        }
        const photoIssue = refIssue(project, hold.mediaId, 'image', `${card} photo`)
        if (photoIssue) {
          issues.push({ severity: 'fatal', message: photoIssue })
        }
        if (holdIndex > 0) {
          const previous = sorted[holdIndex - 1]
          if (hold.startFrame < previous.endFrame - 0.001) {
            issues.push({
              severity: 'fatal',
              message: `${card} overlaps the previous card.`,
            })
          }
        }
      })
    }

    const voiceMediaId = sponsor.audio?.mediaId ?? startSegmentTail.voice.mediaId
    const voice = getMediaById(project, voiceMediaId)
    if (sponsor.audio?.mediaId) {
      const voiceIssue = refIssue(
        project,
        sponsor.audio.mediaId,
        'audio',
        `${who}: the sponsor voice`,
      )
      if (voiceIssue) {
        issues.push({ severity: 'fatal', message: voiceIssue })
      }
    }
    if (voice && sponsor.audio?.trim) {
      const trim = sponsor.audio.trim
      const voiceMax = getMediaMaxFrames(voice, project.fps)
      if (!isFiniteNumber(trim.startFrame) || trim.startFrame < 0) {
        issues.push({
          severity: 'fatal',
          message: `${who}: the voice start time is invalid.`,
        })
      } else if (trim.endFrame > trim.startFrame) {
        if (voiceMax !== undefined && trim.endFrame > voiceMax) {
          issues.push({
            severity: 'fatal',
            message: `${who}: the voice end is after the audio file ends.`,
          })
        }
      } else if (voiceMax !== undefined && trim.startFrame > voiceMax) {
        issues.push({
          severity: 'fatal',
          message: `${who}: the voice start is after the audio file ends.`,
        })
      }
    }
  })

  return issues
}

export function validateStartSegmentTailProject(
  project: StartSegmentTailProject,
  forRender = false,
): ValidationResult {
  const errors = getStartSegmentTailIssues(project, { forRender })
    .filter((issue) => issue.severity === 'fatal')
    .map((issue) => issue.message)
  return { valid: errors.length === 0, errors }
}


