import type React from 'react'
import type { MediaAsset, Project } from '../../../shared/project'
import { MediaUrlImport } from './MediaUrlImport'

const formatBytes = (bytes: number): string => {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const MediaRow: React.FC<{ media: MediaAsset }> = ({ media }) => (
  <li className="media-row">
    <span className={`badge ${media.kind}`}>{media.kind}</span>
    <span className="media-name" title={media.fileName}>
      {media.fileName}
    </span>
    <span className="media-meta">
      {media.durationInSeconds !== undefined
        ? `${media.durationInSeconds.toFixed(1)}s`
        : formatBytes(media.sizeBytes)}
    </span>
  </li>
)

export const MediaLibrary: React.FC<{
  project: Project
  uploading: boolean
  onUploadFiles: (files: File[]) => Promise<void>
  onImportUrl?: (url: string) => Promise<MediaAsset>
  error?: string
}> = ({ project, uploading, onUploadFiles, onImportUrl, error }) => {
  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Media library</h3>
          <p className="card-subtitle">Videos, audio, images and logos for this project.</p>
        </div>
        <label className={`btn small${uploading ? ' disabled' : ''}`}>
          {uploading ? 'Uploading...' : 'Upload files'}
          <input
            type="file"
            accept="video/*,audio/*,image/*"
            multiple
            hidden
            disabled={uploading}
            onChange={(event) => {
              const files = Array.from(event.currentTarget.files ?? [])
              event.currentTarget.value = ''
              if (files.length > 0) {
                void onUploadFiles(files)
              }
            }}
          />
        </label>
      </div>
      <div className="card-body">
        {onImportUrl ? <MediaUrlImport onImport={onImportUrl} /> : null}
        {error ? <p className="inline-error">{error}</p> : null}
        {project.media.length === 0 ? (
          <p className="empty">No media yet. Upload the opening, sponsor footage, closing, logos and audio.</p>
        ) : (
          <ul className="media-list">
            {project.media.map((media) => (
              <MediaRow key={media.id} media={media} />
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}
