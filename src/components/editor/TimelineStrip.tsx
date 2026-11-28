import type React from 'react'
import { formatClock } from '../../../shared/media'
import type { Segment, SegmentProject } from '../../../shared/project'
import { buildTimeline } from '../../../shared/timeline'

const segmentLabel = (segment: Segment): string => {
  if (segment.type === 'opening') {
    return 'Opening'
  }
  if (segment.type === 'closing') {
    return 'Closing'
  }
  return segment.sponsorName || 'Sponsor'
}

export const TimelineStrip: React.FC<{ project: SegmentProject }> = ({ project }) => {
  const timeline = buildTimeline(project)

  return (
    <div className="timeline-wrap">
      <div className="timeline">
        {timeline.items.map((item) => (
          <div
            key={item.segment.id}
            className={`timeline-item ${item.segment.type}`}
            style={{ flexGrow: Math.max(1, item.durationInFrames) }}
            title={`${segmentLabel(item.segment)} · ${(item.durationInFrames / project.fps).toFixed(1)}s`}
          >
            <span>{segmentLabel(item.segment)}</span>
            <em>{(item.durationInFrames / project.fps).toFixed(1)}s</em>
          </div>
        ))}
      </div>
      <div className="timeline-meta">
        <span>{timeline.items.length} segments</span>
        <span>
          Total {formatClock(timeline.totalDurationInFrames / project.fps)} ·{' '}
          {timeline.totalDurationInFrames} frames
        </span>
      </div>
    </div>
  )
}
