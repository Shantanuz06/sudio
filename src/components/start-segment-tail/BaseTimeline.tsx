import type React from 'react'
import { formatClock } from '../../../shared/media'
import {
  formatTimeInput,
  getStartSegmentTailMediaInserts,
} from '../../../shared/start-segment-tail'
import { getMediaMaxFrames, getMediaById, type StartSegmentTailProject } from '../../../shared/project'

interface BaseTimelineProps {
  project: StartSegmentTailProject
  frame: number
  durationInFrames: number
  onSeek: (frame: number) => void
}

export const BaseTimeline: React.FC<BaseTimelineProps> = ({
  project,
  frame,
  durationInFrames,
  onSeek,
}) => {
  const base = getMediaById(project, project.startSegmentTail.baseVideoMediaId)
  const baseMax = getMediaMaxFrames(base, project.fps)
  const fps = project.fps
  const headStart = project.startSegmentTail.head.startFrame
  const headEnd = project.startSegmentTail.head.endFrame
  const tailStart = project.startSegmentTail.tail.startFrame
  const tailEnd = project.startSegmentTail.tail.endFrame

  const sponsors = project.startSegmentTail.sponsors.filter((sponsor) => !sponsor.draft)
  const mediaInserts = [
    ...getStartSegmentTailMediaInserts(project, 'head').map((insert) => ({
      ...insert,
      timelineStart: headStart + insert.startFrame,
    })),
    ...getStartSegmentTailMediaInserts(project, 'tail').map((insert) => ({
      ...insert,
      timelineStart: tailStart + insert.startFrame,
    })),
  ]

  const segments: Array<{
    id: string
    label: string
    startFrame: number
    endFrame: number
    kind: 'head' | 'tail' | 'sponsor'
  }> = [
    {
      id: 'head',
      label: 'Shared start',
      startFrame: headStart,
      endFrame: headEnd,
      kind: 'head',
    },
    ...sponsors.map((sponsor, index) => ({
      id: sponsor.id,
      label: `Sponsor ${index + 1}`,
      startFrame: sponsor.segment.startFrame,
      endFrame: sponsor.segment.endFrame,
      kind: 'sponsor' as const,
    })),
    {
      id: 'tail',
      label: 'Shared tail',
      startFrame: tailStart,
      endFrame: tailEnd,
      kind: 'tail',
    },
  ]

  const handleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const ratio = (event.clientX - rect.left) / Math.max(1, rect.width)
    const frame = Math.round(ratio * durationInFrames)
    onSeek(Math.max(0, Math.min(durationInFrames, frame)))
  }

  return (
    <div className="base-timeline">
      <div
        className="base-timeline-track"
        role="slider"
        aria-label="Base video timeline"
        aria-valuemin={0}
        aria-valuemax={durationInFrames}
        aria-valuenow={frame}
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            onSeek(Math.min(durationInFrames, frame + 1))
          } else if (event.key === 'ArrowLeft') {
            onSeek(Math.max(0, frame - 1))
          }
        }}
      >
        <div className="base-track-background" />
        {segments.map((segment) => {
          const startRatio = segment.startFrame / Math.max(1, durationInFrames)
          return (
            <div
              key={segment.id}
              className={`base-band base-band-${segment.kind}`}
              style={{
                left: `${startRatio * 100}%`,
                width: `${Math.max(0.5, ((segment.endFrame - segment.startFrame) / durationInFrames) * 100)}%`,
              }}
              title={`${segment.label}: ${formatTimeInput(segment.startFrame, fps)} → ${formatTimeInput(segment.endFrame, fps)}`}
            />
          )
        })}
        {mediaInserts.map((insert) => (
          <div
            key={`${insert.scope}-${insert.id}`}
            className={`base-insert-marker base-insert-marker-${insert.scope}`}
            style={{
              left: `${(insert.timelineStart / Math.max(1, durationInFrames)) * 100}%`,
              width: `${Math.max(0.5, (insert.durationInFrames / Math.max(1, durationInFrames)) * 100)}%`,
            }}
            title={`${insert.scope === 'head' ? 'Head' : 'Tail'} media: ${insert.media.fileName} (${formatTimeInput(insert.startFrame, fps)} for ${formatTimeInput(insert.durationInFrames, fps)}s)`}
          />
        ))}
        <div
          className="base-playhead"
          style={{ left: `${(frame / Math.max(1, durationInFrames)) * 100}%` }}
        />
      </div>
      <div className="base-timeline-meta">
        <span>{baseMax ? formatTimeInput(baseMax, fps) : formatTimeInput(durationInFrames, fps)}</span>
        <span>{formatClock(durationInFrames / fps)}</span>
      </div>
    </div>
  )
}