import type React from 'react'
import { Composition } from 'remotion'
import { getStartSegmentTailDurationInFrames } from '../../shared/start-segment-tail'
import { createProjectFromFormat } from '../../shared/formats'
import {
  getProjectRenderDimensions,
  type Id,
  type Project,
} from '../../shared/project'
import { getTotalDurationInFrames } from '../../shared/timeline'
import { VideoComposition } from '../engine/VideoComposition'

const defaultProject = createProjectFromFormat('Untitled Project', 'custom')

const projectDuration = (project: Project, sponsorId?: Id): number =>
  project.kind === 'start-segment-tail'
    ? getStartSegmentTailDurationInFrames(project, sponsorId)
    : getTotalDurationInFrames(project)

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="ProjectVideo"
      component={VideoComposition}
      durationInFrames={Math.max(1, projectDuration(defaultProject))}
      fps={defaultProject.fps}
      width={defaultProject.width}
      height={defaultProject.height}
      defaultProps={{ project: defaultProject }}
      calculateMetadata={({
        props,
      }: {
        props: { project: Project; sponsorId?: Id }
      }) => {
        const dimensions = getProjectRenderDimensions(
          props.project,
          props.sponsorId,
        )
        return {
          durationInFrames: Math.max(1, projectDuration(props.project, props.sponsorId)),
          fps: props.project.fps,
          width: dimensions.width,
          height: dimensions.height,
        }
      }}
    />
  )
}
