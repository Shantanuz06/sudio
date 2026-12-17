import type React from 'react'
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, useVideoConfig } from 'remotion'
import { getStartSegmentTailMediaInserts } from '../../../shared/start-segment-tail'
import { getMediaById, type StartSegmentTailProject } from '../../../shared/project'
import { StartSegmentTailMediaReplacement } from './StartSegmentTailMediaReplacement'

export const StartSegmentTailBasePreview: React.FC<{ project: StartSegmentTailProject }> = ({
  project,
}) => {
  const { durationInFrames: timelineDuration } = useVideoConfig()
  const base = getMediaById(project, project.startSegmentTail.baseVideoMediaId)
  const config = project.startSegmentTail
  const scheduledInserts = [
    ...getStartSegmentTailMediaInserts(project, 'head').map((insert) => ({
      ...insert,
      from: config.head.startFrame + insert.startFrame,
    })),
    ...getStartSegmentTailMediaInserts(project, 'tail').map((insert) => ({
      ...insert,
      from: config.tail.startFrame + insert.startFrame,
    })),
  ]
    .filter(
      (insert) =>
        Number.isFinite(insert.from) && insert.from >= 0 && insert.from < timelineDuration,
    )
    .map((insert) => ({
      ...insert,
      from: Math.floor(insert.from),
      durationInFrames: Math.max(
        1,
        Math.min(insert.durationInFrames, timelineDuration - Math.floor(insert.from)),
      ),
    }))

  if (!base) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: '#000',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#fff',
          fontSize: 24,
        }}
      >
        Choose a base video to preview.
      </AbsoluteFill>
    )
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      <OffthreadVideo
        src={base.url}
        muted
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
      {base.hasAudio !== false ? (
        <Audio src={base.url} volume={1} />
      ) : null}
      {scheduledInserts.map((insert) => (
        <Sequence
          key={`${insert.scope}-${insert.id}`}
          from={insert.from}
          durationInFrames={insert.durationInFrames}
        >
          <StartSegmentTailMediaReplacement media={insert.media} />
        </Sequence>
      ))}
    </AbsoluteFill>
  )
}