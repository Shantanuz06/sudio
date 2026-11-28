import type React from 'react'
import { Img, Sequence, interpolate, useCurrentFrame } from 'remotion'
import {
  clamp,
  getMediaById,
  type Overlay,
  type SegmentProject,
} from '../../shared/project'

const OverlayView: React.FC<{
  overlay: Overlay
  project: SegmentProject
  durationInFrames: number
}> = ({ overlay, project, durationInFrames }) => {
  const frame = useCurrentFrame()
  const animation = overlay.animation
  const animationDuration = Math.max(0, animation?.durationInFrames ?? 0)

  let opacity = overlay.opacity ?? 1
  let translateY = 0

  if (animation && animationDuration > 0) {
    if (animation.in === 'fade') {
      opacity *= interpolate(frame, [0, animationDuration], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    }
    if (animation.in === 'slideUp') {
      const enter = interpolate(frame, [0, animationDuration], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
      opacity *= enter
      translateY += (1 - enter) * 40
    }
    if (animation.out === 'fade') {
      opacity *= interpolate(
        frame,
        [durationInFrames - animationDuration, durationInFrames],
        [1, 0],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
      )
    }
    if (animation.out === 'slideDown') {
      const exit = interpolate(
        frame,
        [durationInFrames - animationDuration, durationInFrames],
        [0, 1],
        { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
      )
      opacity *= 1 - exit
      translateY += exit * 40
    }
  }

  const baseStyle: React.CSSProperties = {
    position: 'absolute',
    left: `${overlay.x * 100}%`,
    top: `${overlay.y * 100}%`,
    width: overlay.width !== undefined ? `${overlay.width * 100}%` : undefined,
    height: overlay.height !== undefined ? `${overlay.height * 100}%` : undefined,
    opacity: clamp(opacity, 0, 1),
    zIndex: overlay.zIndex ?? 20,
    transform: `translateY(${translateY}px) rotate(${overlay.rotation ?? 0}deg)`,
  }

  if (overlay.kind === 'text') {
    return (
      <div
        style={{
          ...baseStyle,
          color: overlay.color ?? project.theme.foreground,
          fontFamily: overlay.fontFamily ?? project.theme.fontFamily,
          fontSize: overlay.fontSizePx ?? 56,
          fontWeight: overlay.fontWeight ?? 600,
          textAlign: overlay.textAlign ?? 'left',
          lineHeight: 1.2,
          whiteSpace: 'pre-wrap',
          textShadow: '0 4px 24px rgba(0,0,0,0.45)',
        }}
      >
        {overlay.text}
      </div>
    )
  }

  const media = getMediaById(project, overlay.mediaId)
  if (!media) {
    return null
  }

  return (
    <div style={baseStyle}>
      <Img
        src={media.url}
        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
      />
    </div>
  )
}

export const OverlayRenderer: React.FC<{
  overlays: Overlay[]
  project: SegmentProject
  segmentDurationInFrames: number
}> = ({ overlays, project, segmentDurationInFrames }) => {
  return (
    <Sequence layout="none">
      {overlays.map((overlay) => {
        const start = Math.max(0, overlay.timing?.startFrame ?? 0)
        const end = Math.min(
          segmentDurationInFrames,
          overlay.timing?.endFrame ?? segmentDurationInFrames,
        )
        const duration = Math.max(0, Math.round(end - start))
        if (duration <= 0) {
          return null
        }
        return (
          <Sequence key={overlay.id} from={start} durationInFrames={duration} layout="none">
            <OverlayView
              overlay={overlay}
              project={project}
              durationInFrames={duration}
            />
          </Sequence>
        )
      })}
    </Sequence>
  )
}
