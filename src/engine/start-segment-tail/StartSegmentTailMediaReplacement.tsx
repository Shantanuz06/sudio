import type React from 'react'
import { AbsoluteFill, Img, OffthreadVideo } from 'remotion'
import type { MediaAsset } from '../../../shared/project'

export const StartSegmentTailMediaReplacement: React.FC<{ media: MediaAsset }> = ({
  media,
}) => {
  return (
    <AbsoluteFill style={{ backgroundColor: '#000' }}>
      {media.kind === 'video' ? (
        <OffthreadVideo
          src={media.url}
          muted
          volume={0}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : (
        <Img
          src={media.url}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      )}
    </AbsoluteFill>
  )
}
