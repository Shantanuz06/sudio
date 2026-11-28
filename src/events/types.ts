import type { ComponentType } from 'react'
import type { Segment, SegmentProject, Theme } from '../../shared/project'

export interface SceneProps {
  project: SegmentProject
  segment: Segment
  durationInFrames: number
  theme: Theme
}

export type SceneComponent = ComponentType<SceneProps>

export interface EventFormat {
  id: string
  title: string
  OpeningScene: SceneComponent
  SponsorScene: SceneComponent
  ClosingScene: SceneComponent
}

export type SceneVariant = 'minimal'
