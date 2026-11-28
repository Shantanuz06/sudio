import {
  DEFAULT_FPS,
  DEFAULT_SEGMENT_DURATION_IN_FRAMES,
  createId,
  getMediaById,
  getMediaMaxFrames,
  isFiniteNumber,
  type DeepdaanAudio,
  type DeepdaanConfig,
  type DeepdaanPhotoHold,
  type DeepdaanProject,
  type DeepdaanRange,
  type DeepdaanSponsor,
  type Id,
  type MediaAsset,
  type ValidationResult,
} from './project'

export interface DeepdaanIssue {
  severity: 'fatal' | 'warning'
  message: string
}

export interface DeepdaanTimelineItem {
  id: string
  kind: 'head' | 'footage' | 'card' | 'tail'
  startFrame: number
  durationInFrames: number
  sourceStartFrame: number
  hold?: DeepdaanPhotoHold
}

export function createDeepdaanConfig(fps = DEFAULT_FPS): DeepdaanConfig {
  return {
    head: { startFrame: 0, endFrame: 8 * fps },
    tail: { startFrame: 0, endFrame: 8 * fps },
    cardLabel: 'Deepdaan',
    backgroundMusic: { volume: 0.12, loop: true },
    voice: { volume: 1 },
    sponsors: [],
  }
}

export function createDeepdaanSponsor(index: number, fps = DEFAULT_FPS): DeepdaanSponsor {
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

export function createDeepdaanPhotoHold(
  segment: DeepdaanRange,
  fps = DEFAULT_FPS,
): DeepdaanPhotoHold {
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

export function deepdaanOutputFileName(name: string, index: number): string {
  return `${sanitizeFileName(name) || `sponsor-${index + 1}`}.mp4`
}

export function getDeepdaanSponsors(project: DeepdaanProject): DeepdaanSponsor[] {
  return project.deepdaan.sponsors.filter((sponsor) => !sponsor.draft)
}

export function getSelectedDeepdaanSponsor(
  project: DeepdaanProject,
  sponsorId?: Id,
): DeepdaanSponsor | undefined {
  const sponsors = getDeepdaanSponsors(project)
  return sponsors.find((sponsor) => sponsor.id === sponsorId) ?? sponsors[0]
}

function validHolds(sponsor: DeepdaanSponsor): DeepdaanPhotoHold[] {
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
  kind: DeepdaanTimelineItem['kind'],
  sourceStartFrame: number,
  durationInFrames: number,
): DeepdaanTimelineItem | null {
  if (durationInFrames <= 0) {
    return null
  }
  return { id, kind, startFrame: 0, durationInFrames, sourceStartFrame }
}

export function buildDeepdaanTimeline(
  project: DeepdaanProject,
  sponsorId?: Id,
): DeepdaanTimelineItem[] {
  const sponsor = getSelectedDeepdaanSponsor(project, sponsorId)
  if (!sponsor) {
    return []
  }
  const { head, tail } = project.deepdaan
  const items: DeepdaanTimelineItem[] = []

  const add = (item: DeepdaanTimelineItem | null) => {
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

export function getDeepdaanDurationInFrames(
  project: DeepdaanProject,
  sponsorId?: Id,
): number {
  return buildDeepdaanTimeline(project, sponsorId).reduce(
    (total, item) => total + item.durationInFrames,
    0,
  )
}

export function resolveDeepdaanVoice(
  project: DeepdaanProject,
  sponsor: DeepdaanSponsor,
): { media: MediaAsset; trim?: DeepdaanAudio['trim']; volume: number } | null {
  const own = sponsor.audio
  const mediaId = own?.mediaId ?? project.deepdaan.voice.mediaId
  const media = getMediaById(project, mediaId)
  if (!media) {
    return null
  }
  return {
    media,
    trim: own?.trim,
    volume: own?.volume ?? project.deepdaan.voice.volume,
  }
}

function rangeIssue(
  label: string,
  range: DeepdaanRange,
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
  project: DeepdaanProject,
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

export function getDeepdaanIssues(
  project: DeepdaanProject,
  options: { forRender?: boolean } = {},
): DeepdaanIssue[] {
  const forRender = options.forRender ?? false
  const issues: DeepdaanIssue[] = []
  const { deepdaan } = project
  const base = getMediaById(project, deepdaan.baseVideoMediaId)
  const maxFrames = base ? getMediaMaxFrames(base, project.fps) : undefined

  if (!base) {
    issues.push({
      severity: forRender ? 'fatal' : 'warning',
      message: 'Choose the base video. Every sponsor video is cut from this one file.',
    })
  } else if (base.kind !== 'video') {
    issues.push({ severity: 'fatal', message: 'The base video must be a video file.' })
  }

  const headIssue = rangeIssue('The shared head', deepdaan.head, maxFrames, project.fps)
  if (headIssue) {
    issues.push({ severity: 'fatal', message: headIssue })
  }
  const tailIssue = rangeIssue('The shared tail', deepdaan.tail, maxFrames, project.fps)
  if (tailIssue) {
    issues.push({ severity: 'fatal', message: tailIssue })
  }

  const logoIssue = refIssue(project, deepdaan.logoMediaId, 'image', 'The logo')
  if (logoIssue) {
    issues.push({ severity: 'fatal', message: logoIssue })
  }
  const cardBgIssue = refIssue(
    project,
    deepdaan.cardBackgroundMediaId,
    'video',
    'The card background',
  )
  if (cardBgIssue) {
    issues.push({ severity: 'fatal', message: cardBgIssue })
  }
  const musicIssue = refIssue(
    project,
    deepdaan.backgroundMusic.mediaId,
    'audio',
    'The background music',
  )
  if (musicIssue) {
    issues.push({ severity: 'fatal', message: musicIssue })
  }
  const sharedVoiceIssue = refIssue(
    project,
    deepdaan.voice.mediaId,
    'audio',
    'The shared voice track',
  )
  if (sharedVoiceIssue) {
    issues.push({ severity: 'fatal', message: sharedVoiceIssue })
  }

  const activeSponsors = deepdaan.sponsors.filter((sponsor) => !sponsor.draft)
  if (activeSponsors.length === 0) {
    issues.push({
      severity: forRender ? 'fatal' : 'warning',
      message: 'Add at least one sponsor. Draft sponsors are skipped.',
    })
  }

  let previousEnd: number | undefined
  deepdaan.sponsors.forEach((sponsor, index) => {
    if (sponsor.draft) {
      return
    }
    const who = sponsor.name.trim() ? `"${sponsor.name}"` : `Sponsor ${index + 1}`
    if (!sponsor.name.trim()) {
      issues.push({
        severity: forRender ? 'fatal' : 'warning',
        message: `Sponsor ${index + 1} needs a name. The name is also used for the MP4 file.`,
      })
    }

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

    const voiceMediaId = sponsor.audio?.mediaId ?? deepdaan.voice.mediaId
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

export function validateDeepdaanProject(
  project: DeepdaanProject,
  forRender = false,
): ValidationResult {
  const errors = getDeepdaanIssues(project, { forRender })
    .filter((issue) => issue.severity === 'fatal')
    .map((issue) => issue.message)
  return { valid: errors.length === 0, errors }
}


