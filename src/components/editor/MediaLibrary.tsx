import { useEffect, useState } from 'react'
import type React from 'react'
import type { MediaAsset, Project } from '../../../shared/project'
import { api } from '../../app/api'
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
  onAttachCommon?: (mediaId: string) => Promise<MediaAsset>
  error?: string
}> = ({ project, uploading, onUploadFiles, onImportUrl, onAttachCommon, error }) => {
  const [commonMedia, setCommonMedia] = useState<MediaAsset[]>([])
  const [selectedCommonId, setSelectedCommonId] = useState('')
  const [attaching, setAttaching] = useState(false)
  const [commonError, setCommonError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    api
      .listCommonMedia()
      .then((loaded) => {
        if (!cancelled) {
          setCommonMedia(loaded)
        }
      })
      .catch(() => {
        // Common media is optional; project uploads still work without it.
      })
    return () => {
      cancelled = true
    }
  }, [])

  const attachCommon = async () => {
    if (!onAttachCommon || !selectedCommonId) {
      return
    }
    setAttaching(true)
    setCommonError(null)
    try {
      await onAttachCommon(selectedCommonId)
      setSelectedCommonId('')
    } catch (attachError) {
      setCommonError(
        attachError instanceof Error ? attachError.message : 'Could not attach common media.',
      )
    } finally {
      setAttaching(false)
    }
  }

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
        {onAttachCommon && commonMedia.length > 0 ? (
          <div className="common-attach">
            <select
              value={selectedCommonId}
              onChange={(event) => setSelectedCommonId(event.target.value)}
            >
              <option value="">Add from common media…</option>
              {commonMedia.map((media) => (
                <option key={media.id} value={media.id}>
                  {media.kind} · {media.fileName}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn small ghost"
              onClick={() => void attachCommon()}
              disabled={!selectedCommonId || attaching}
            >
              {attaching ? 'Adding...' : 'Add to project'}
            </button>
          </div>
        ) : null}
        {commonError ? <p className="inline-error">{commonError}</p> : null}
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
