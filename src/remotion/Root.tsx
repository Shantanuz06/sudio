import type React from 'react'
import { Composition } from 'remotion'
import { createProjectFromFormat } from '../../shared/formats'
import type { Project } from '../../shared/project'
import { getTotalDurationInFrames } from '../../shared/timeline'
import { VideoComposition } from '../engine/VideoComposition'

const defaultProject = createProjectFromFormat('Untitled Project', 'custom')

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ProjectVideo"
      component={VideoComposition}
      durationInFrames={Math.max(1, getTotalDurationInFrames(defaultProject))}
      fps={defaultProject.fps}
      width={defaultProject.width}
      height={defaultProject.height}
      defaultProps={{ project: defaultProject }}
      calculateMetadata={({ props }: { props: { project: Project } }) => {
        return {
          durationInFrames: Math.max(1, getTotalDurationInFrames(props.project)),
          fps: props.project.fps,
          width: props.project.width,
          height: props.project.height,
        }
      }}
    />
  )
}
