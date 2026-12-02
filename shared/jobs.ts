import type { Id } from './project'

export type RenderMode = 'combined' | 'individual'
export type RenderStatus = 'queued' | 'bundling' | 'rendering' | 'completed' | 'failed'

export interface RenderOutput {
  label: string
  fileName: string
  url: string
  sizeBytes?: number
  sponsorId?: Id
  startedAt?: string
  finishedAt?: string
}

export interface RenderJob {
  id: Id
  projectId: Id
  mode: RenderMode
  status: RenderStatus
  progress: number
  outputs: RenderOutput[]
  error?: string
  createdAt: string
  updatedAt: string
}

export interface RenderRequest {
  mode: RenderMode
}

export interface CompressRenderResult {
  fileName: string
  sizeBytes?: number
  compressed?: boolean
  url?: string
  error?: string
}

export interface CompressRendersResponse {
  results: CompressRenderResult[]
}
