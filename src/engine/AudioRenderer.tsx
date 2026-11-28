import type React from 'react'
import { Audio, Loop } from 'remotion'
import { getMediaById, type SegmentProject, type Segment } from '../../shared/project'

export const AudioRenderer: React.FC<{ project: SegmentProject; segment: Segment }> = ({
  project,
  segment,
}) => {
  const audio = segment.audio
  if (!audio) {
    return null
  }

  const media = getMediaById(project, audio.mediaId)
  if (!media) {
    return null
  }

  const sourceFrames = audio.trim
    ? Math.max(1, Math.round(audio.trim.endFrame - audio.trim.startFrame))
    : Math.max(1, Math.ceil((media.durationInSeconds ?? 0) * project.fps))

  const audioElement = (
    <Audio
      src={media.url}
      volume={audio.volume}
      trimBefore={audio.trim?.startFrame}
      durationInFrames={audio.trim ? sourceFrames : undefined}
    />
  )

  if (audio.loop) {
    return <Loop durationInFrames={sourceFrames}>{audioElement}</Loop>
  }

  return audioElement
}
