import type React from 'react'
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  useCurrentFrame,
} from 'remotion'
import { getMediaById, type SegmentProject, type Segment } from '../../shared/project'
import { getEventFormat } from '../events/registry'
import { AudioRenderer } from './AudioRenderer'
import { OverlayRenderer } from './OverlayRenderer'

export const SegmentRenderer: React.FC<{
  project: SegmentProject
  segment: Segment
  durationInFrames: number
}> = ({ project, segment, durationInFrames }) => {
  const frame = useCurrentFrame()
  const format = getEventFormat(project.formatId)
  const source = getMediaById(project, segment.video?.mediaId)
  const background = getMediaById(project, segment.backgroundMediaId)
  const Scene =
    segment.type === 'opening'
      ? format.OpeningScene
      : segment.type === 'closing'
        ? format.ClosingScene
        : format.SponsorScene

  const inDuration = segment.transitionIn?.type === 'fade'
    ? segment.transitionIn.durationInFrames
    : 0
  const outDuration = segment.transitionOut?.type === 'fade'
    ? segment.transitionOut.durationInFrames
    : 0
  const inOpacity = inDuration > 0
    ? interpolate(frame, [0, inDuration], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0
  const outOpacity = outDuration > 0
    ? interpolate(frame, [durationInFrames - outDuration, durationInFrames], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      })
    : 0
  const blackOpacity = Math.max(inOpacity, outOpacity)

  return (
    <AbsoluteFill style={{ backgroundColor: segment.backgroundColor ?? project.theme.background }}>
      {source && segment.video ? (
        <OffthreadVideo
          src={source.url}
          trimBefore={segment.video.trim.startFrame}
          durationInFrames={Math.max(1, segment.video.trim.endFrame - segment.video.trim.startFrame)}
          muted={segment.video.muted}
          volume={segment.video.volume ?? 1}
          playbackRate={segment.video.playbackRate}
          style={{
            width: '100%',
            height: '100%',
            objectFit: segment.video.fit ?? 'cover',
          }}
        />
      ) : background ? (
        <Img
          src={background.url}
          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
      ) : null}

      <Scene
        project={project}
        segment={segment}
        durationInFrames={durationInFrames}
        theme={project.theme}
      />

      <OverlayRenderer
        overlays={segment.overlays}
        project={project}
        segmentDurationInFrames={durationInFrames}
      />

      <AudioRenderer project={project} segment={segment} />

      {blackOpacity > 0 ? (
        <AbsoluteFill style={{ backgroundColor: '#000000', opacity: blackOpacity }} />
      ) : null}
    </AbsoluteFill>
  )
}
