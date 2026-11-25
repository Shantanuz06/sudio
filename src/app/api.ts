import type { MediaAsset, Project } from '../../shared/project'
import type { RenderJob, RenderMode } from '../../shared/jobs'

interface ApiErrorBody {
  error?: string
  details?: string[]
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init)
  const body = (await response.json().catch(() => ({}))) as T & ApiErrorBody
  if (!response.ok) {
    const details = Array.isArray(body.details) ? ` ${body.details.join(' ')}` : ''
    throw new Error(`${body.error ?? `Request failed (${response.status})`}${details}`)
  }
  return body
}

const jsonHeaders = { 'Content-Type': 'application/json' }

export const api = {
  listProjects: (): Promise<Project[]> => request('/api/projects'),

  createProject: (name: string, formatId: string): Promise<Project> =>
    request('/api/projects', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ name, formatId }),
    }),

  getProject: (id: string): Promise<Project> =>
    request(`/api/projects/${encodeURIComponent(id)}`),

  saveProject: (project: Project): Promise<Project> =>
    request(`/api/projects/${encodeURIComponent(project.id)}`, {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify({ project }),
    }),

  deleteProject: (id: string): Promise<{ ok: boolean }> =>
    request(`/api/projects/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  uploadMedia: (projectId: string, file: File): Promise<{ asset: MediaAsset; project: Project }> => {
    const formData = new FormData()
    formData.append('file', file)
    return request(`/api/projects/${encodeURIComponent(projectId)}/media`, {
      method: 'POST',
      body: formData,
    })
  },

  startRender: (projectId: string, mode: RenderMode): Promise<RenderJob> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/render`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ mode }),
    }),

  getJob: (jobId: string): Promise<RenderJob> =>
    request(`/api/renders/${encodeURIComponent(jobId)}`),

  listJobs: (projectId: string): Promise<RenderJob[]> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/renders`),
}
