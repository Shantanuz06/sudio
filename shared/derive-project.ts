import type { Project } from './project'

export function buildIndividualProject(project: Project, sponsorId: string): Project {
  const sponsor = project.sponsors.find((item) => item.id === sponsorId)
  if (!sponsor) {
    throw new Error(`Unknown sponsor segment: ${sponsorId}`)
  }
  return {
    ...project,
    sponsors: [sponsor],
  }
}
