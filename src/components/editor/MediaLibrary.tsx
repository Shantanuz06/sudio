import { useEffect, useState } from 'react'
import type React from 'react'
import type { MediaAsset, Project } from '../../../shared/project'
import { api } from '../../app/api'
import { CollapsibleCard } from './CollapsibleCard'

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
  onAttachCommon?: (mediaId: string) => Promise<MediaAsset>
  error?: string
  collapsible?: boolean
  defaultCollapsed?: boolean
}> = ({
  project,
  uploading,
  onUploadFiles,
  onAttachCommon,
  error,
  collapsible = false,
  defaultCollapsed = false,
}) => {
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

  const uploadButton = (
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
  )

  const body = (
    <>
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
        <p className="empty">
          No media yet. Upload the opening, sponsor footage, closing, logos and audio.
        </p>
      ) : (
        <ul className="media-list">
          {project.media.map((media) => (
            <MediaRow key={media.id} media={media} />
          ))}
        </ul>
      )}
    </>
  )

  if (collapsible) {
    return (
      <CollapsibleCard
        title="Media library"
        subtitle="Videos, audio, images and logos for this project."
        collapsedSummary={`${project.media.length} media file${project.media.length === 1 ? '' : 's'}`}
        defaultCollapsed={defaultCollapsed}
        headerActions={uploadButton}
      >
        {body}
      </CollapsibleCard>
    )
  }

  return (
    <section className="card">
      <div className="card-header">
        <div>
          <h3 className="card-title">Media library</h3>
          <p className="card-subtitle">Videos, audio, images and logos for this project.</p>
        </div>
        {uploadButton}
      </div>
      <div className="card-body">{body}</div>
    </section>
  )
}
