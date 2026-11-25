import { useState } from 'react'
import type React from 'react'
import {
  clamp,
  createId,
  type MediaAsset,
  type Overlay,
  type OverlayKind,
  type Project,
} from '../../../shared/project'
import { framesToSeconds, secondsToFrames } from '../../../shared/media'
import { FormField } from './FormField'

const createOverlay = (kind: OverlayKind, index: number): Overlay => ({
  id: createId(),
  kind,
  name: kind === 'text' ? `Text ${index}` : kind === 'logo' ? `Logo ${index}` : `Image ${index}`,
  text: kind === 'text' ? 'New text' : undefined,
  fontSizePx: 56,
  fontWeight: 600,
  color: '#ffffff',
  textAlign: 'left',
  x: 0.08,
  y: 0.08,
  width: kind === 'text' ? 0.5 : 0.2,
  height: kind === 'text' ? undefined : 0.2,
  rotation: 0,
  opacity: 1,
  zIndex: 20,
  animation: { in: 'fade', out: 'fade', durationInFrames: 15 },
})

const percent = (value: number | undefined): string =>
  value === undefined ? '' : String(Math.round(value * 100))

export const OverlayEditor: React.FC<{
  project: Project
  overlays: Overlay[]
  segmentDurationInFrames: number
  onChange: (overlays: Overlay[]) => void
  onUploadFile: (file: File) => Promise<MediaAsset>
}> = ({ project, overlays, segmentDurationInFrames, onChange, onUploadFile }) => {
  const [uploadingId, setUploadingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const images = project.media.filter((media) => media.kind === 'image')
  const fps = project.fps

  const update = (id: string, patch: Partial<Overlay>) => {
    onChange(overlays.map((overlay) => (overlay.id === id ? { ...overlay, ...patch } : overlay)))
  }

  const addOverlay = (kind: OverlayKind) => {
    onChange([...overlays, createOverlay(kind, overlays.length + 1)])
  }

  const uploadImage = async (overlay: Overlay, file: File) => {
    setUploadingId(overlay.id)
    setError(null)
    try {
      const asset = await onUploadFile(file)
      if (asset.kind === 'image') {
        update(overlay.id, { mediaId: asset.id })
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Upload failed.')
    } finally {
      setUploadingId(null)
    }
  }

  return (
    <div className="overlay-editor">
      <div className="section-row">
        <span className="field-label">Overlays</span>
        <div className="button-row">
          <button type="button" className="btn small ghost" onClick={() => addOverlay('text')}>
            + Text
          </button>
          <button type="button" className="btn small ghost" onClick={() => addOverlay('image')}>
            + Image
          </button>
          <button type="button" className="btn small ghost" onClick={() => addOverlay('logo')}>
            + Logo
          </button>
        </div>
      </div>
      {error ? <p className="inline-error">{error}</p> : null}
      {overlays.length === 0 ? (
        <p className="empty small">Add text, images or a logo to place over this segment.</p>
      ) : (
        <div className="overlay-list">
          {overlays.map((overlay) => {
            const timing = overlay.timing
            const animation = overlay.animation
            return (
              <details key={overlay.id} className="overlay-item">
                <summary>
                  <span className={`badge ${overlay.kind}`}>{overlay.kind}</span>
                  <span className="overlay-name">{overlay.name}</span>
                  {!overlay.mediaId && overlay.kind !== 'text' ? (
                    <span className="badge warn">needs image</span>
                  ) : null}
                </summary>
                <div className="overlay-fields">
                  <FormField label="Name">
                    <input
                      value={overlay.name}
                      onChange={(event) => update(overlay.id, { name: event.target.value })}
                    />
                  </FormField>

                  {overlay.kind === 'text' ? (
                    <>
                      <FormField label="Text">
                        <textarea
                          rows={2}
                          value={overlay.text ?? ''}
                          onChange={(event) => update(overlay.id, { text: event.target.value })}
                        />
                      </FormField>
                      <div className="field-grid">
                        <FormField label="Font size (px)">
                          <input
                            type="number"
                            min={8}
                            max={240}
                            value={overlay.fontSizePx ?? 56}
                            onChange={(event) =>
                              update(overlay.id, { fontSizePx: Number(event.target.value) })
                            }
                          />
                        </FormField>
                        <FormField label="Weight">
                          <select
                            value={overlay.fontWeight ?? 600}
                            onChange={(event) =>
                              update(overlay.id, { fontWeight: Number(event.target.value) })
                            }
                          >
                            <option value={400}>Regular</option>
                            <option value={600}>Semibold</option>
                            <option value={700}>Bold</option>
                          </select>
                        </FormField>
                        <FormField label="Color">
                          <input
                            type="color"
                            value={overlay.color ?? '#ffffff'}
                            onChange={(event) => update(overlay.id, { color: event.target.value })}
                          />
                        </FormField>
                        <FormField label="Align">
                          <select
                            value={overlay.textAlign ?? 'left'}
                            onChange={(event) =>
                              update(overlay.id, {
                                textAlign: event.target.value as Overlay['textAlign'],
                              })
                            }
                          >
                            <option value="left">Left</option>
                            <option value="center">Center</option>
                            <option value="right">Right</option>
                          </select>
                        </FormField>
                      </div>
                    </>
                  ) : (
                    <div className="field">
                      <span className="field-label">Image</span>
                      <div className="inline-controls">
                        <select
                          value={overlay.mediaId ?? ''}
                          onChange={(event) =>
                            update(overlay.id, { mediaId: event.target.value || undefined })
                          }
                        >
                          <option value="">Choose an image...</option>
                          {images.map((image) => (
                            <option key={image.id} value={image.id}>
                              {image.fileName}
                            </option>
                          ))}
                        </select>
                        <label className="btn small ghost file-btn">
                          {uploadingId === overlay.id ? 'Uploading...' : 'Upload'}
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            disabled={uploadingId === overlay.id}
                            onChange={(event) => {
                              const file = event.currentTarget.files?.[0]
                              event.currentTarget.value = ''
                              if (file) {
                                void uploadImage(overlay, file)
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  )}

                  <div className="field-grid">
                    <FormField label="X (%)">
                      <input
                        type="number"
                        min={-20}
                        max={100}
                        value={percent(overlay.x)}
                        onChange={(event) =>
                          update(overlay.id, {
                            x: clamp(Number(event.target.value) / 100, -1, 2),
                          })
                        }
                      />
                    </FormField>
                    <FormField label="Y (%)">
                      <input
                        type="number"
                        min={-20}
                        max={100}
                        value={percent(overlay.y)}
                        onChange={(event) =>
                          update(overlay.id, {
                            y: clamp(Number(event.target.value) / 100, -1, 2),
                          })
                        }
                      />
                    </FormField>
                    <FormField label="Width (%)">
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={percent(overlay.width)}
                        onChange={(event) =>
                          update(overlay.id, {
                            width:
                              event.target.value === ''
                                ? undefined
                                : clamp(Number(event.target.value) / 100, 0.01, 2),
                          })
                        }
                      />
                    </FormField>
                    <FormField label="Height (%)">
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={percent(overlay.height)}
                        onChange={(event) =>
                          update(overlay.id, {
                            height:
                              event.target.value === ''
                                ? undefined
                                : clamp(Number(event.target.value) / 100, 0.01, 2),
                          })
                        }
                      />
                    </FormField>
                    <FormField label="Rotation">
                      <input
                        type="number"
                        min={-180}
                        max={180}
                        value={overlay.rotation ?? 0}
                        onChange={(event) =>
                          update(overlay.id, { rotation: Number(event.target.value) })
                        }
                      />
                    </FormField>
                    <FormField label="Opacity (%)">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={Math.round((overlay.opacity ?? 1) * 100)}
                        onChange={(event) =>
                          update(overlay.id, {
                            opacity: clamp(Number(event.target.value) / 100, 0, 1),
                          })
                        }
                      />
                    </FormField>
                    <FormField label="Layer">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        value={overlay.zIndex ?? 20}
                        onChange={(event) =>
                          update(overlay.id, { zIndex: Number(event.target.value) })
                        }
                      />
                    </FormField>
                  </div>

                  <div className="field">
                    <label className="checkbox">
                      <input
                        type="checkbox"
                        checked={Boolean(timing)}
                        onChange={(event) =>
                          update(overlay.id, {
                            timing: event.target.checked
                              ? { startFrame: 0, endFrame: segmentDurationInFrames }
                              : undefined,
                          })
                        }
                      />
                      Show only part of this segment
                    </label>
                    {timing ? (
                      <div className="field-grid">
                        <FormField label="Start (s)">
                          <input
                            type="number"
                            min={0}
                            step={0.1}
                            value={framesToSeconds(timing.startFrame, fps)}
                            onChange={(event) => {
                              const start = clamp(
                                secondsToFrames(Number(event.target.value) || 0, fps),
                                0,
                                Math.max(0, timing.endFrame - 1),
                              )
                              update(overlay.id, { timing: { ...timing, startFrame: start } })
                            }}
                          />
                        </FormField>
                        <FormField label="End (s)">
                          <input
                            type="number"
                            min={0}
                            step={0.1}
                            value={framesToSeconds(timing.endFrame, fps)}
                            onChange={(event) => {
                              const end = clamp(
                                secondsToFrames(Number(event.target.value) || 0, fps),
                                timing.startFrame + 1,
                                segmentDurationInFrames,
                              )
                              update(overlay.id, { timing: { ...timing, endFrame: end } })
                            }}
                          />
                        </FormField>
                      </div>
                    ) : null}
                  </div>

                  <div className="field-grid">
                    <FormField label="Animate in">
                      <select
                        value={animation?.in ?? 'none'}
                        onChange={(event) =>
                          update(overlay.id, {
                            animation: {
                              in: event.target.value as NonNullable<Overlay['animation']>['in'],
                              out: animation?.out ?? 'none',
                              durationInFrames: animation?.durationInFrames ?? 15,
                            },
                          })
                        }
                      >
                        <option value="none">None</option>
                        <option value="fade">Fade</option>
                        <option value="slideUp">Slide up</option>
                      </select>
                    </FormField>
                    <FormField label="Animate out">
                      <select
                        value={animation?.out ?? 'none'}
                        onChange={(event) =>
                          update(overlay.id, {
                            animation: {
                              in: animation?.in ?? 'none',
                              out: event.target.value as NonNullable<Overlay['animation']>['out'],
                              durationInFrames: animation?.durationInFrames ?? 15,
                            },
                          })
                        }
                      >
                        <option value="none">None</option>
                        <option value="fade">Fade</option>
                        <option value="slideDown">Slide down</option>
                      </select>
                    </FormField>
                    <FormField label="Animation duration (s)">
                      <input
                        type="number"
                        min={0}
                        step={0.1}
                        value={framesToSeconds(animation?.durationInFrames ?? 15, fps)}
                        onChange={(event) =>
                          update(overlay.id, {
                            animation: {
                              in: animation?.in ?? 'none',
                              out: animation?.out ?? 'none',
                              durationInFrames: secondsToFrames(
                                Number(event.target.value) || 0,
                                fps,
                              ),
                            },
                          })
                        }
                      />
                    </FormField>
                  </div>

                  <div className="button-row">
                    <button
                      type="button"
                      className="btn small danger"
                      onClick={() => onChange(overlays.filter((item) => item.id !== overlay.id))}
                    >
                      Remove overlay
                    </button>
                  </div>
                </div>
              </details>
            )
          })}
        </div>
      )}
    </div>
  )
}
