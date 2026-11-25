import type { Project } from './project'

export function resolveMediaUrl(url: string, baseUrl: string): string {
  if (/^(https?:|data:|blob:)/i.test(url)) {
    return url
  }
  return new URL(url, baseUrl).toString()
}

export function hydrateProjectForRender(project: Project, baseUrl: string): Project {
  return {
    ...project,
    media: project.media.map((media) => ({
      ...media,
      url: resolveMediaUrl(media.url, baseUrl),
    })),
  }
}

export const secondsToFrames = (seconds: number, fps: number): number =>
  Math.max(0, Math.round(seconds * fps))

export const framesToSeconds = (frames: number, fps: number): number =>
  Math.round((frames / fps) * 100) / 100

export const formatClock = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00.0'
  }
  const minutes = Math.floor(seconds / 60)
  const remaining = seconds - minutes * 60
  return `${minutes}:${remaining.toFixed(1).padStart(4, '0')}`
}
