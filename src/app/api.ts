import type { MediaAsset, Project } from '../../shared/project'
import type { CompressRendersResponse, RenderJob, RenderMode } from '../../shared/jobs'
import type { PublishRecord, PublishRequest, PublishResponse } from '../../shared/publish'
import type {
  Contact,
  ContactBulkResult,
  ContactImportPreview,
  ContactImportResult,
  ContactInput,
} from '../../shared/contacts'
import type { PublishJob, PublishJobRequest } from '../../shared/publish-jobs'
import type { PublishSettings, PublishSettingsInput } from '../../shared/publish-settings'
import type { AuthStatus } from '../../shared/auth'
import type {
  AppSettingsInput,
  PublicAppSettings,
} from '../../shared/settings'

interface ApiErrorBody {
  error?: string
  details?: string[]
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init)
  const body = (await response.json().catch(() => ({}))) as T & ApiErrorBody
  if (!response.ok) {
    if (response.status === 401) {
      window.dispatchEvent(new Event('sudio:unauthorized'))
    }
    const details = Array.isArray(body.details) ? ` ${body.details.join(' ')}` : ''
    throw new Error(`${body.error ?? `Request failed (${response.status})`}${details}`)
  }
  return body
}

const jsonHeaders = { 'Content-Type': 'application/json' }

const contactImportForm = (file: File): FormData => {
  const formData = new FormData()
  formData.append('file', file)
  return formData
}

export const api = {
  getAuthStatus: (): Promise<AuthStatus> => request('/api/auth/status'),

  login: (password: string): Promise<AuthStatus> =>
    request('/api/auth/login', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ password }),
    }),

  logout: (): Promise<{ ok: boolean }> =>
    request('/api/auth/logout', { method: 'POST' }),

  getSettings: (): Promise<PublicAppSettings> => request('/api/settings'),

  saveSettings: (input: AppSettingsInput): Promise<PublicAppSettings> =>
    request('/api/settings', {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify(input),
    }),

  listCommonMedia: (): Promise<MediaAsset[]> => request('/api/common-media'),

  uploadCommonMedia: (file: File): Promise<MediaAsset> => {
    const formData = new FormData()
    formData.append('file', file)
    return request('/api/common-media', { method: 'POST', body: formData })
  },

  importCommonMediaFromUrl: (url: string): Promise<MediaAsset> =>
    request('/api/common-media/import', {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ url }),
    }),

  deleteCommonMedia: (mediaId: string): Promise<{ ok: boolean }> =>
    request(`/api/common-media/${encodeURIComponent(mediaId)}`, { method: 'DELETE' }),

  attachCommonMedia: (
    projectId: string,
    mediaId: string,
  ): Promise<{ asset: MediaAsset; project: Project }> =>
    request(`/api/common-media/${encodeURIComponent(mediaId)}/attach`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ projectId }),
    }),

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

  importMediaFromUrl: (
    projectId: string,
    url: string,
  ): Promise<{ asset: MediaAsset; project: Project }> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/media/import`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ url }),
    }),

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

  compressRenders: (
    jobId: string,
    fileNames?: string[],
  ): Promise<CompressRendersResponse> =>
    request(`/api/renders/${encodeURIComponent(jobId)}/compress`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ fileNames }),
    }),

  publish: (projectId: string, payload: PublishRequest): Promise<PublishResponse> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/publish`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(payload),
    }),

  listPublishes: (projectId: string): Promise<PublishRecord[]> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/publishes`),

  listContacts: (projectId: string): Promise<Contact[]> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/contacts`),

  previewContactImport: (
    projectId: string,
    file: File,
    jobId?: string,
  ): Promise<ContactImportPreview> =>
    request(
      `/api/projects/${encodeURIComponent(projectId)}/contacts/import?preview=1${
        jobId ? `&jobId=${encodeURIComponent(jobId)}` : ''
      }`,
      {
        method: 'POST',
        body: contactImportForm(file),
      },
    ),

  importContacts: (
    projectId: string,
    file: File,
    jobId?: string,
  ): Promise<ContactImportResult> =>
    request(
      `/api/projects/${encodeURIComponent(projectId)}/contacts/import${
        jobId ? `?jobId=${encodeURIComponent(jobId)}` : ''
      }`,
      {
        method: 'POST',
        body: contactImportForm(file),
      },
    ),

  addContact: (projectId: string, input: ContactInput): Promise<Contact> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/contacts`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(input),
    }),

  bulkUpsertContacts: (projectId: string, contacts: ContactInput[]): Promise<ContactBulkResult> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/contacts/bulk`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify({ contacts }),
    }),

  updateContact: (
    projectId: string,
    contactId: string,
    input: Partial<ContactInput>,
  ): Promise<Contact> =>
    request(
      `/api/projects/${encodeURIComponent(projectId)}/contacts/${encodeURIComponent(contactId)}`,
      {
        method: 'PUT',
        headers: jsonHeaders,
        body: JSON.stringify(input),
      },
    ),

  deleteContact: (projectId: string, contactId: string): Promise<{ ok: boolean }> =>
    request(
      `/api/projects/${encodeURIComponent(projectId)}/contacts/${encodeURIComponent(contactId)}`,
      { method: 'DELETE' },
    ),

  clearContacts: (projectId: string): Promise<{ ok: boolean; removed: number }> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/contacts`, { method: 'DELETE' }),

  startPublishJob: (projectId: string, payload: PublishJobRequest): Promise<PublishJob> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/publish-jobs`, {
      method: 'POST',
      headers: jsonHeaders,
      body: JSON.stringify(payload),
    }),

  listPublishJobs: (projectId: string): Promise<PublishJob[]> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/publish-jobs`),

  getPublishJob: (projectId: string, jobId: string): Promise<PublishJob> =>
    request(
      `/api/projects/${encodeURIComponent(projectId)}/publish-jobs/${encodeURIComponent(jobId)}`,
    ),

  retryFailedPublish: (projectId: string, jobId: string): Promise<PublishJob> =>
    request(
      `/api/projects/${encodeURIComponent(projectId)}/publish-jobs/${encodeURIComponent(jobId)}/retry-failed`,
      { method: 'POST' },
    ),

  cancelPublishJob: (projectId: string, jobId: string): Promise<PublishJob> =>
    request(
      `/api/projects/${encodeURIComponent(projectId)}/publish-jobs/${encodeURIComponent(jobId)}/cancel`,
      { method: 'POST' },
    ),

  getPublishSettings: (projectId: string): Promise<PublishSettings> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/publish-settings`),

  savePublishSettings: (
    projectId: string,
    input: PublishSettingsInput,
  ): Promise<PublishSettings> =>
    request(`/api/projects/${encodeURIComponent(projectId)}/publish-settings`, {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify(input),
    }),
}
