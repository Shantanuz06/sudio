import type React from 'react'
import { Composition } from 'remotion'
import { getDeepdaanDurationInFrames } from '../../shared/deepdaan'
import { createProjectFromFormat } from '../../shared/formats'
import type { Id, Project } from '../../shared/project'
import { getTotalDurationInFrames } from '../../shared/timeline'
import { VideoComposition } from '../engine/VideoComposition'

const defaultProject = createProjectFromFormat('Untitled Project', 'custom')

const projectDuration = (project: Project, sponsorId?: Id): number =>
  project.kind === 'deepdaan'
    ? getDeepdaanDurationInFrames(project, sponsorId)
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
        return {
          durationInFrames: Math.max(1, projectDuration(props.project, props.sponsorId)),
          fps: props.project.fps,
          width: props.project.width,
          height: props.project.height,
        }
      }}
    />
  )
}
