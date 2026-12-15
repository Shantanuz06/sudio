import { useEffect, useState } from 'react'
import type React from 'react'
import { api } from '../../app/api'
import type { MediaAsset } from '../../../shared/project'

const formatBytes = (bytes: number): string => {
  if (!bytes || bytes <= 0) {
    return '—'
  }
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let index = 0
  while (value >= 1024 && index < units.length - 1) {
    value /= 1024
    index += 1
  }
  return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

export const CommonMediaPanel: React.FC = () => {
  const [media, setMedia] = useState<MediaAsset[]>([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [importing, setImporting] = useState(false)
  const [url, setUrl] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    api
      .listCommonMedia()
      .then((loaded) => {
        if (cancelled) {
          return
        }
        setMedia(loaded)
        setError(null)
      })
      .catch((loadError) => {
        if (cancelled) {
          return
        }
        setError(loadError instanceof Error ? loadError.message : 'Could not load common media.')
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const uploadFiles = async (files: File[]) => {
    setUploading(true)
    setError(null)
    setNotice(null)
    let added = 0
    for (const file of files) {
      try {
        const asset = await api.uploadCommonMedia(file)
        setMedia((current) => [asset, ...current])
        added += 1
      } catch (uploadError) {
        setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.')
      }
    }
    if (added > 0) {
      setNotice(`Uploaded ${added} file${added === 1 ? '' : 's'} to common media.`)
    }
    setUploading(false)
  }

  const importUrl = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!url.trim()) {
      setError('Enter a video link.')
      return
    }
    setImporting(true)
    setError(null)
    setNotice(null)
    try {
      const asset = await api.importCommonMediaFromUrl(url.trim())
      setMedia((current) => [asset, ...current])
      setUrl('')
      setNotice('Imported video into common media.')
    } catch (importError) {
      setError(importError instanceof Error ? importError.message : 'Could not import video.')
    } finally {
      setImporting(false)
    }
  }

  const remove = async (asset: MediaAsset) => {
    if (!window.confirm(`Delete "${asset.fileName}" from common media?`)) {
      return
    }
    try {
      await api.deleteCommonMedia(asset.id)
      setMedia((current) => current.filter((item) => item.id !== asset.id))
    } catch (removeError) {
      setError(removeError instanceof Error ? removeError.message : 'Could not delete media.')
    }
  }

  return (
    <section className="panel common-media-panel">
      <div className="panel-heading">
        <div>
          <h1>Common media</h1>
          <p>
            Upload videos, audio and images once, then attach them to any project from the
            editor's media library.
          </p>
        </div>
        <label className={`btn small primary${uploading ? ' disabled' : ''}`}>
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
                void uploadFiles(files)
              }
            }}
          />
        </label>
      </div>

      <form className="common-media-import" onSubmit={importUrl}>
        <input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="Paste a video link to import"
        />
        <button type="submit" className="btn small ghost" disabled={importing}>
          {importing ? 'Importing...' : 'Import video'}
        </button>
      </form>

      {error ? <p className="inline-error">{error}</p> : null}
      {notice ? <p className="inline-notice">{notice}</p> : null}

      {loading ? (
        <p className="empty">Loading common media...</p>
      ) : media.length === 0 ? (
        <p className="empty">No common media yet. Upload files to reuse across projects.</p>
      ) : (
        <div className="common-media-grid">
          {media.map((asset) => (
            <article key={asset.id} className="common-media-card">
              <div className="common-media-head">
                <span className={`badge ${asset.kind}`}>{asset.kind}</span>
                <button
                  type="button"
                  className="btn small danger"
                  onClick={() => void remove(asset)}
                >
                  Delete
                </button>
              </div>
              <strong title={asset.fileName}>{asset.fileName}</strong>
              <span className="common-media-meta">
                {asset.durationInSeconds !== undefined
                  ? `${asset.durationInSeconds.toFixed(1)}s`
                  : formatBytes(asset.sizeBytes)}
                {asset.width && asset.height ? ` · ${asset.width}×${asset.height}` : ''}
              </span>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
