import { useState } from 'react'
import type React from 'react'
import type { ReactNode } from 'react'
import {
  clamp,
  getMediaById,
  getMediaMaxFrames,
  type MediaAsset,
  type Project,
  type Segment,
  type SegmentBase,
} from '../../../shared/project'
import { framesToSeconds, secondsToFrames } from '../../../shared/media'
import { getSegmentDurationInFrames } from '../../../shared/timeline'
import { FormField } from './FormField'
import { MediaUrlImport } from './MediaUrlImport'
import { OverlayEditor } from './OverlayEditor'

const durationSeconds = (segment: Segment, fps: number): string =>
  (getSegmentDurationInFrames(segment) / fps).toFixed(1)

export const SegmentEditor: React.FC<{
  project: Project
  segment: Segment
  title: string
  actions?: ReactNode
  onChange: (segment: Segment) => void
  onUploadFile: (file: File) => Promise<MediaAsset>
  onImportUrl?: (url: string) => Promise<MediaAsset>
}> = ({ project, segment, title, actions, onChange, onUploadFile, onImportUrl }) => {
  const [busy, setBusy] = useState<'video' | 'audio' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const fps = project.fps
  const videos = project.media.filter((media) => media.kind === 'video')
  const audioTracks = project.media.filter((media) => media.kind === 'audio')
  const images = project.media.filter((media) => media.kind === 'image')
  const video = segment.video
  const selectedVideo = getMediaById(project, video?.mediaId)
  const maxFrames =
    getMediaMaxFrames(selectedVideo, fps) ??
    Math.max(video?.trim.endFrame ?? fps * 10, fps * 10)
  const audio = segment.audio
  const segmentFrames = getSegmentDurationInFrames(segment)

  const patch = (value: Partial<SegmentBase>) => {
    onChange({ ...segment, ...value } as Segment)
  }

  const applyVideo = (asset: MediaAsset) => {
    const max = getMediaMaxFrames(asset, fps) ?? fps * 10
    patch({
      video: {
        mediaId: asset.id,
        trim: { startFrame: 0, endFrame: max },
        muted: false,
        fit: 'cover',
        volume: 1,
      },
      durationInFrames: undefined,
    })
  }

  const uploadVideo = async (file: File) => {
    setBusy('video')
    setError(null)
    try {
      const asset = await onUploadFile(file)
      if (asset.kind === 'video') {
        applyVideo(asset)
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.')
    } finally {
      setBusy(null)
    }
  }

  const uploadAudio = async (file: File) => {
    setBusy('audio')
    setError(null)
    try {
      const asset = await onUploadFile(file)
      if (asset.kind === 'audio') {
        patch({ audio: { mediaId: asset.id, volume: 1, loop: false } })
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.')
    } finally {
      setBusy(null)
    }
  }

  const selectVideo = (mediaId: string) => {
    if (!mediaId) {
      patch({ video: undefined, durationInFrames: segment.durationInFrames ?? 150 })
      return
    }
    const asset = getMediaById(project, mediaId)
    if (asset) {
      applyVideo(asset)
    }
  }

  const selectAudio = (mediaId: string) => {
    if (!mediaId) {
      patch({ audio: undefined })
      return
    }
    patch({ audio: { mediaId, volume: 1, loop: false } })
  }

  return (
    <section className="card segment-card">
      <div className="card-header">
        <div>
          <h3 className="card-title">{title}</h3>
          <p className="card-subtitle">
            {segment.type} · {durationSeconds(segment, fps)}s
          </p>
        </div>
        {actions ? <div className="button-row">{actions}</div> : null}
      </div>
      <div className="card-body">
        {error ? <p className="inline-error">{error}</p> : null}

        {segment.type === 'sponsor' ? (
          <>
            <div className="field-grid">
              <FormField label="Sponsor name">
                <input
                  value={segment.sponsorName}
                  onChange={(event) => onChange({ ...segment, sponsorName: event.target.value })}
                />
              </FormField>
              <FormField label="Tagline">
                <input
                  value={segment.tagline ?? ''}
                  onChange={(event) => onChange({ ...segment, tagline: event.target.value })}
                />
              </FormField>
            </div>
            <FormField label="Sponsor message">
              <textarea
                rows={2}
                value={segment.message}
                onChange={(event) => onChange({ ...segment, message: event.target.value })}
              />
            </FormField>
          </>
        ) : (
          <>
            <div className="field-grid">
              <FormField label="Title">
                <input
                  value={segment.title}
                  onChange={(event) => onChange({ ...segment, title: event.target.value })}
                />
              </FormField>
              <FormField label="Subtitle">
                <input
                  value={segment.subtitle}
                  onChange={(event) => onChange({ ...segment, subtitle: event.target.value })}
                />
              </FormField>
            </div>
          </>
        )}

        <div className="subsection">
          <div className="section-row">
            <span className="field-label">Source video</span>
            <div className="button-row">
              <label className="btn small ghost file-btn">
                {busy === 'video' ? 'Uploading...' : 'Upload video'}
                <input
                  type="file"
                  accept="video/*"
                  hidden
                  disabled={busy !== null}
                  onChange={(event) => {
                    const file = event.currentTarget.files?.[0]
                    event.currentTarget.value = ''
                    if (file) {
                      void uploadVideo(file)
                    }
                  }}
                />
              </label>
            </div>
          </div>
          {onImportUrl ? (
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
                applyVideo(asset)
              }}
            />
          ) : null}
          <div className="field-grid">
            <FormField label="Video">
              <select value={video?.mediaId ?? ''} onChange={(event) => selectVideo(event.target.value)}>
                <option value="">None (title card)</option>
                {videos.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.fileName}
                  </option>
                ))}
              </select>
            </FormField>
            {video ? (
              <>
                <FormField label="Start (s)" hint={`Source: ${(maxFrames / fps).toFixed(1)}s`}>
                  <input
                    type="number"
                    min={0}
                    step={0.1}
                    value={framesToSeconds(video.trim.startFrame, fps)}
                    onChange={(event) => {
                      const startFrame = clamp(
                        secondsToFrames(Number(event.target.value) || 0, fps),
                        0,
                        Math.max(0, video.trim.endFrame - 1),
                      )
                      patch({ video: { ...video, trim: { ...video.trim, startFrame } } })
                    }}
                  />
                </FormField>
                <FormField label="End (s)">
                  <input
                    type="number"
                    min={0}
                    step={0.1}
                    value={framesToSeconds(video.trim.endFrame, fps)}
                    onChange={(event) => {
                      const endFrame = clamp(
                        secondsToFrames(Number(event.target.value) || 0, fps),
                        video.trim.startFrame + 1,
                        maxFrames,
                      )
                      patch({ video: { ...video, trim: { ...video.trim, endFrame } } })
                    }}
                  />
                </FormField>
                <FormField label="Fit">
                  <select
                    value={video.fit ?? 'cover'}
                    onChange={(event) =>
                      patch({ video: { ...video, fit: event.target.value as 'cover' | 'contain' } })
                    }
                  >
                    <option value="cover">Cover</option>
                    <option value="contain">Contain</option>
                  </select>
                </FormField>
                <FormField label="Video volume">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={video.volume ?? 1}
                    onChange={(event) =>
                      patch({ video: { ...video, volume: Number(event.target.value) } })
                    }
                  />
                </FormField>
              </>
            ) : (
              <FormField label="Duration (s)" hint="Used when there is no video.">
                <input
                  type="number"
                  min={0.5}
                  step={0.5}
                  value={framesToSeconds(segment.durationInFrames ?? 150, fps)}
                  onChange={(event) =>
                    patch({
                      durationInFrames: Math.max(
                        1,
                        secondsToFrames(Number(event.target.value) || 1, fps),
                      ),
                    })
                  }
                />
              </FormField>
            )}
          </div>
          {video ? (
            <div className="button-row">
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={video.muted ?? false}
                  onChange={(event) =>
                    patch({ video: { ...video, muted: event.target.checked } })
                  }
                />
                Mute source audio
              </label>
              <button
                type="button"
                className="btn small ghost"
                onClick={() =>
                  patch({
                    video: {
                      ...video,
                      trim: { ...video.trim, startFrame: 0, endFrame: maxFrames },
                    },
                  })
                }
              >
                Use full clip
              </button>
            </div>
          ) : null}
        </div>

        <div className="subsection">
          <FormField label="Background image (optional)" hint="Used only when there is no source video.">
            <select
              value={segment.backgroundMediaId ?? ''}
              onChange={(event) =>
                patch({ backgroundMediaId: event.target.value || undefined })
              }
            >
              <option value="">None</option>
              {images.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.fileName}
                </option>
              ))}
            </select>
          </FormField>
        </div>

        <div className="subsection">
          <div className="section-row">
            <span className="field-label">Music / sound effects</span>
            <label className="btn small ghost file-btn">
              {busy === 'audio' ? 'Uploading...' : 'Upload audio'}
              <input
                type="file"
                accept="audio/*"
                hidden
                disabled={busy !== null}
                onChange={(event) => {
                  const file = event.currentTarget.files?.[0]
                  event.currentTarget.value = ''
                  if (file) {
                    void uploadAudio(file)
                  }
                }}
              />
            </label>
          </div>
          <div className="field-grid">
            <FormField label="Audio track">
              <select value={audio?.mediaId ?? ''} onChange={(event) => selectAudio(event.target.value)}>
                <option value="">None</option>
                {audioTracks.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.fileName}
                  </option>
                ))}
              </select>
            </FormField>
            {audio ? (
              <>
                <FormField label="Volume">
                  <input
                    type="range"
                    min={0}
                    max={2}
                    step={0.05}
                    value={audio.volume}
                    onChange={(event) =>
                      patch({ audio: { ...audio, volume: Number(event.target.value) } })
                    }
                  />
                </FormField>
                <label className="checkbox">
                  <input
                    type="checkbox"
                    checked={audio.loop ?? false}
                    onChange={(event) =>
                      patch({ audio: { ...audio, loop: event.target.checked } })
                    }
                  />
                  Loop audio
                </label>
              </>
            ) : null}
          </div>
        </div>

        <OverlayEditor
          project={project}
          overlays={segment.overlays}
          segmentDurationInFrames={segmentFrames}
          onChange={(overlays) => patch({ overlays })}
          onUploadFile={onUploadFile}
        />
      </div>
    </section>
  )
}
