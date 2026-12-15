import { useState } from 'react'
import type React from 'react'
import type { MediaAsset, MediaKind, Project } from '../../../shared/project'
import { FormField } from '../editor/FormField'
import { MediaUrlImport } from '../editor/MediaUrlImport'

const acceptFor = (kind: MediaKind): string => {
  if (kind === 'video') {
    return 'video/*'
  }
  if (kind === 'audio') {
    return 'audio/*'
  }
  return 'image/*'
}

export const MediaPicker: React.FC<{
  project: Project
  kind: MediaKind
  label: string
  value?: string
  onChange: (mediaId: string | undefined, asset?: MediaAsset) => void
  onUploadFile: (file: File) => Promise<MediaAsset>
  onImportUrl?: (url: string) => Promise<MediaAsset>
  allowNone?: boolean
  noneLabel?: string
  hint?: string
  uploadLabel?: string
}> = ({
  project,
  kind,
  label,
  value,
  onChange,
  onUploadFile,
  onImportUrl,
  allowNone = true,
  noneLabel = 'None',
  hint,
  uploadLabel,
}) => {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const options = project.media.filter((media) => media.kind === kind)

  const upload = async (file: File) => {
    setBusy(true)
    setError(null)
    try {
      const asset = await onUploadFile(file)
      if (asset.kind !== kind) {
        setError(`Choose a ${kind} file.`)
        return
      }
      onChange(asset.id, asset)
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="asset-picker">
      <FormField label={label} hint={hint}>
        <select
          value={value ?? ''}
          onChange={(event) => {
            const mediaId = event.target.value || undefined
            onChange(mediaId, options.find((media) => media.id === mediaId))
          }}
        >
          {allowNone ? <option value="">{noneLabel}</option> : null}
          {options.map((media) => (
            <option key={media.id} value={media.id}>
              {media.fileName}
              {media.width && media.height && (
                <span className="asset-aspect">
                  ({media.width}×{media.height})
                </span>
              )}
            </option>
          ))}
        </select>
      </FormField>
      <label className="btn small ghost file-btn asset-upload">
        {busy ? 'Uploading...' : uploadLabel ?? `Upload ${kind}`}
        <input
          type="file"
          accept={acceptFor(kind)}
          hidden
          disabled={busy}
          onChange={(event) => {
            const file = event.currentTarget.files?.[0]
            event.currentTarget.value = ''
            if (file) {
              void upload(file)
            }
          }}
        />
      </label>
      {kind === 'video' && onImportUrl ? (
        <MediaUrlImport
          compact
          buttonLabel="Import video"
          onImport={onImportUrl}
          onImported={(asset) => {
            if (asset.kind !== 'video') {
              setError('Choose a video link.')
              return
            }
            setError(null)
            onChange(asset.id, asset)
          }}
        />
      ) : null}
      {error ? <p className="inline-error asset-error">{error}</p> : null}
    </div>
  )
}
