import type { Project } from './project'

export function resolveMediaUrl(url: string, baseUrl: string): string {
  if (/^(https?:|data:|blob:)/i.test(url)) {
    return url
  }
  return new URL(url, baseUrl).toString()
}

const withAccessToken = (url: string, accessToken?: string): string => {
  if (!accessToken) {
    return url
  }
  try {
    const parsed = new URL(url)
    parsed.searchParams.set('access', accessToken)
    return parsed.toString()
  } catch {
    return url
  }
}

export function hydrateProjectForRender(
  project: Project,
  baseUrl: string,
  accessToken?: string,
): Project {
  return {
    ...project,
    media: project.media.map((media) => ({
      ...media,
      url: withAccessToken(resolveMediaUrl(media.url, baseUrl), accessToken),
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
