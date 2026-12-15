import type React from 'react'
import { AbsoluteFill, Audio, OffthreadVideo } from 'remotion'
import { getMediaById, type StartSegmentTailProject } from '../../../shared/project'

export const StartSegmentTailBasePreview: React.FC<{ project: StartSegmentTailProject }> = ({
  project,
}) => {
  const base = getMediaById(project, project.startSegmentTail.baseVideoMediaId)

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
    </AbsoluteFill>
  )
}