import type React from 'react'
import { AbsoluteFill, Series } from 'remotion'
import type { Id, Project, SegmentProject } from '../../shared/project'
import { buildTimeline } from '../../shared/timeline'
import { StartSegmentTailVideo } from './start-segment-tail/StartSegmentTailVideo'
import { SegmentRenderer } from './SegmentRenderer'

const SegmentVideo: React.FC<{ project: SegmentProject }> = ({ project }) => {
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

export const VideoComposition: React.FC<{
  project: Project
  sponsorId?: Id
}> = ({ project, sponsorId }) => {
  if (project.kind === 'start-segment-tail') {
    return <StartSegmentTailVideo project={project} sponsorId={sponsorId} />
  }
  return <SegmentVideo project={project} />
}
