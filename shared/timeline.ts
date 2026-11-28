import {
  getSegmentSourceDurationInFrames,
  type Segment,
  type SegmentProject,
} from './project'

export interface TimelineItem {
  segment: Segment
  startFrame: number
  durationInFrames: number
}

export interface Timeline {
  items: TimelineItem[]
  totalDurationInFrames: number
}

export const getSegmentDurationInFrames = (segment: Segment): number =>
  getSegmentSourceDurationInFrames(segment, 1)

export function buildTimeline(project: SegmentProject): Timeline {
  const segments: Segment[] = [project.opening, ...project.sponsors, project.closing]
  const items: TimelineItem[] = []
  let cursor = 0

  for (const segment of segments) {
    const durationInFrames = getSegmentDurationInFrames(segment)
    items.push({ segment, startFrame: cursor, durationInFrames })
    cursor += durationInFrames
  }

  return { items, totalDurationInFrames: cursor }
}

export const getTotalDurationInFrames = (project: SegmentProject): number =>
  buildTimeline(project).totalDurationInFrames
