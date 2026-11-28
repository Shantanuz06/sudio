import type { SegmentProject } from './project'

export function buildIndividualProject(project: SegmentProject, sponsorId: string): SegmentProject {
  const sponsor = project.sponsors.find((item) => item.id === sponsorId)
  if (!sponsor) {
    throw new Error(`Unknown sponsor segment: ${sponsorId}`)
  }
  return {
    ...project,
    sponsors: [sponsor],
  }
}
