import type React from 'react'
import { AbsoluteFill, Series } from 'remotion'
import type { Project } from '../../shared/project'
import { buildTimeline } from '../../shared/timeline'
import { SegmentRenderer } from './SegmentRenderer'

export const VideoComposition: React.FC<{ project: Project }> = ({ project }) => {
  const timeline = buildTimeline(project)

  return (
    <AbsoluteFill style={{ backgroundColor: project.theme.background }}>
      <Series>
        {timeline.items.map((item) => (
          <Series.Sequence
            key={item.segment.id}
            durationInFrames={Math.max(1, item.durationInFrames)}
          >
            <SegmentRenderer
              project={project}
              segment={item.segment}
              durationInFrames={item.durationInFrames}
            />
          </Series.Sequence>
        ))}
      </Series>
    </AbsoluteFill>
  )
}
