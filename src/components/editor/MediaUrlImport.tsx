import { useState } from 'react'
import type React from 'react'
import type { MediaAsset } from '../../../shared/project'

export const MediaUrlImport: React.FC<{
  onImport: (url: string) => Promise<MediaAsset>
  onImported?: (asset: MediaAsset) => void
  buttonLabel?: string
  placeholder?: string
  compact?: boolean
}> = ({
  onImport,
  onImported,
  buttonLabel = 'Import link',
  placeholder = 'Paste a YouTube or video URL',
  compact = false,
}) => {
  const [url, setUrl] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const value = url.trim()
    if (!value || busy) {
      return
    }
    setBusy(true)
    setError(null)
    try {
      const asset = await onImport(value)
      setUrl('')
      onImported?.(asset)
    } catch (importError) {
      setError(
        importError instanceof Error ? importError.message : 'Could not import that link.',
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className={`media-url-import${compact ? ' compact' : ''}`} onSubmit={submit}>
      <div className="media-url-row">
        <input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder={placeholder}
          disabled={busy}
          autoComplete="off"
          spellCheck={false}
        />
        <button
          type="submit"
          className="btn small ghost"
          disabled={busy || !url.trim()}
        >
          {busy ? 'Importing...' : buttonLabel}
        </button>
      </div>
      <p className="media-url-hint">
        YouTube, Shorts or a direct video URL. Downloads can take a while.
      </p>
      {error ? <p className="inline-error">{error}</p> : null}
    </form>
  )
}
