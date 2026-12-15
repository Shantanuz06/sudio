import { useEffect, useState } from 'react'
import type React from 'react'
import { Player } from '@remotion/player'
import type { RenderJob, RenderMode } from '../../shared/jobs'
import { buildIndividualProject } from '../../shared/derive-project'
import { createSponsorSegment, getFormatMeta } from '../../shared/formats'
import { formatClock } from '../../shared/media'
import {
  getProjectRenderDimensions,
  type ClosingSegment,
  type MediaAsset,
  type OpeningSegment,
  type Project,
  type SponsorSegment,
  type Theme,
} from '../../shared/project'
import { getTotalDurationInFrames } from '../../shared/timeline'
import { api } from '../app/api'
import { goTo } from '../app/useHashRoute'
import { StartSegmentTailEditor } from '../components/start-segment-tail/StartSegmentTailEditor'
import { FormField } from '../components/editor/FormField'
import { MediaLibrary } from '../components/editor/MediaLibrary'
import { RenderPanel } from '../components/editor/RenderPanel'
import { SegmentEditor } from '../components/editor/SegmentEditor'
import { TimelineStrip } from '../components/editor/TimelineStrip'
import { VideoComposition } from '../engine/VideoComposition'

type SaveState = 'saved' | 'dirty' | 'saving' | 'error'

const SAVE_LABEL: Record<SaveState, string> = {
  saved: 'Saved',
  dirty: 'Unsaved changes',
  saving: 'Saving...',
  error: 'Save failed',
}

const isActiveJob = (job: RenderJob): boolean =>
  job.status === 'queued' || job.status === 'bundling' || job.status === 'rendering'

export const EditorPage: React.FC<{ projectId: string }> = ({ projectId }) => {
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saveState, setSaveState] = useState<SaveState>('saved')
  const [notice, setNotice] = useState<string | null>(null)
  const [jobs, setJobs] = useState<RenderJob[]>([])
  const [previewMode, setPreviewMode] = useState('combined')
  const [uploading, setUploading] = useState(false)
  const [mediaError, setMediaError] = useState<string | null>(null)
  const [starting, setStarting] = useState<RenderMode | null>(null)
  const [renderError, setRenderError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    api
      .getProject(projectId)
      .then((loaded) => {
        if (!cancelled) {
          setProject(loaded)
          setSaveState('saved')
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setLoadError(error instanceof Error ? error.message : 'Could not load project.')
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })

    api
      .listJobs(projectId)
      .then((loadedJobs) => {
        if (!cancelled) {
          setJobs(loadedJobs)
        }
      })
      .catch(() => {
        if (!cancelled) {
          setJobs([])
        }
      })

    return () => {
      cancelled = true
    }
  }, [projectId])

  useEffect(() => {
    if (saveState !== 'dirty' && saveState !== 'saving') {
      return
    }
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [saveState])

  const activeJobId = jobs.find(isActiveJob)?.id
  useEffect(() => {
    if (!activeJobId) {
      return
    }
    let cancelled = false
    const tick = async () => {
      try {
        const updated = await api.getJob(activeJobId)
        if (!cancelled) {
          setJobs((current) =>
            current.map((job) => (job.id === updated.id ? updated : job)),
          )
        }
      } catch {
        // Keep the last known job state and retry on the next tick.
      }
    }
    const timer = window.setInterval(() => void tick(), 1000)
    void tick()
    return () => {
      cancelled = true
      window.clearInterval(timer)
    }
  }, [activeJobId])

  const modify = (updater: (current: Project) => Project) => {
    setProject((current) => (current ? updater(current) : current))
    setSaveState('dirty')
  }

  const saveProject = async (): Promise<Project | null> => {
    if (!project) {
      return null
    }
    setSaveState('saving')
    setNotice(null)
    try {
      const saved = await api.saveProject(project)
      setProject(saved)
      setSaveState('saved')
      return saved
    } catch (error) {
      setSaveState('error')
      setNotice(error instanceof Error ? error.message : 'Could not save project.')
      return null
    }
  }

  const uploadFile = async (file: File): Promise<MediaAsset> => {
    const result = await api.uploadMedia(projectId, file)
    setProject((previous) =>
      previous
        ? { ...previous, media: [...previous.media, result.asset] }
        : previous,
    )
    setSaveState('dirty')
    return result.asset
  }

  const importMedia = async (url: string): Promise<MediaAsset> => {
    const result = await api.importMediaFromUrl(projectId, url)
    setProject((previous) =>
      previous
        ? { ...previous, media: [...previous.media, result.asset] }
        : previous,
    )
    setSaveState('dirty')
    return result.asset
  }

  const attachCommonMedia = async (mediaId: string): Promise<MediaAsset> => {
    const result = await api.attachCommonMedia(projectId, mediaId)
    setProject((previous) =>
      previous
        ? { ...previous, media: [...previous.media, result.asset] }
        : previous,
    )
    setSaveState('dirty')
    return result.asset
  }

  const uploadFiles = async (files: File[]) => {
    setUploading(true)
    setMediaError(null)
    for (const file of files) {
      try {
        await uploadFile(file)
      } catch (error) {
        setMediaError(error instanceof Error ? error.message : 'Upload failed.')
      }
    }
    setUploading(false)
  }

  const updateOpening = (segment: OpeningSegment) => {
    modify((current) =>
      current.kind === 'segments' ? { ...current, opening: segment } : current,
    )
  }

  const updateClosing = (segment: ClosingSegment) => {
    modify((current) =>
      current.kind === 'segments' ? { ...current, closing: segment } : current,
    )
  }

  const updateSponsor = (index: number, segment: SponsorSegment) => {
    modify((current) =>
      current.kind === 'segments'
        ? {
            ...current,
            sponsors: current.sponsors.map((sponsor, sponsorIndex) =>
              sponsorIndex === index ? segment : sponsor,
            ),
          }
        : current,
    )
  }

  const addSponsor = () => {
    modify((current) =>
      current.kind === 'segments'
        ? {
            ...current,
            sponsors: [
              ...current.sponsors,
              createSponsorSegment(current.formatId, current.sponsors.length),
            ],
          }
        : current,
    )
  }

  const removeSponsor = (index: number) => {
    const sponsor = project?.kind === 'segments' ? project.sponsors[index] : undefined
    if (!sponsor || !window.confirm(`Remove "${sponsor.sponsorName}"?`)) {
      return
    }
    modify((current) =>
      current.kind === 'segments'
        ? {
            ...current,
            sponsors: current.sponsors.filter(
              (_, sponsorIndex) => sponsorIndex !== index,
            ),
          }
        : current,
    )
  }

  const moveSponsor = (index: number, direction: -1 | 1) => {
    modify((current) => {
      if (current.kind !== 'segments') {
        return current
      }
      const target = index + direction
      if (target < 0 || target >= current.sponsors.length) {
        return current
      }
      const sponsors = [...current.sponsors]
      const [moved] = sponsors.splice(index, 1)
      sponsors.splice(target, 0, moved)
      return { ...current, sponsors }
    })
  }

  const updateFormatProp = (key: string, value: string) => {
    modify((current) =>
      current.kind === 'segments'
        ? {
            ...current,
            formatProps: { ...current.formatProps, [key]: value },
          }
        : current,
    )
  }

  const updateTheme = (key: keyof Theme, value: string) => {
    modify((current) => ({
      ...current,
      theme: { ...current.theme, [key]: value },
    }))
  }

  const resetTheme = () => {
    if (!project) {
      return
    }
    const theme = getFormatMeta(project.formatId).theme
    modify((current) => ({ ...current, theme: { ...theme } }))
  }

  const handleRender = async (mode: RenderMode) => {
    setStarting(mode)
    setRenderError(null)
    const saved = await saveProject()
    if (!saved) {
      setStarting(null)
      return
    }
    try {
      const job = await api.startRender(saved.id, mode)
      setJobs((current) => [job, ...current])
    } catch (error) {
      setRenderError(error instanceof Error ? error.message : 'Could not start the render.')
    } finally {
      setStarting(null)
    }
  }

  if (loading) {
    return (
      <div className="center-state">
        <p>Loading project...</p>
      </div>
    )
  }

  if (loadError || !project) {
    return (
      <div className="center-state">
        <p>{loadError ?? 'Project not found.'}</p>
        <button type="button" className="btn" onClick={() => goTo('/')}>
          Back to projects
        </button>
      </div>
    )
  }

  const meta = getFormatMeta(project.formatId)
  const segmentProject = project.kind === 'segments' ? project : null
  const sponsorPreview = segmentProject?.sponsors.find(
    (sponsor) => sponsor.id === previewMode,
  )
  const previewProject =
    segmentProject && sponsorPreview
      ? buildIndividualProject(segmentProject, sponsorPreview.id)
      : segmentProject
  const previewDuration = previewProject
    ? Math.max(1, getTotalDurationInFrames(previewProject))
    : 0
  const previewDimensions = previewProject
    ? getProjectRenderDimensions(previewProject, sponsorPreview?.id)
    : { width: project.width, height: project.height }
  const combinedDuration = segmentProject ? getTotalDurationInFrames(segmentProject) : 0
  const saveLabel = SAVE_LABEL[saveState]
  const previewLabel = sponsorPreview
    ? `Opening + ${sponsorPreview.sponsorName} + Closing`
    : 'Opening + all sponsors + closing'

  return (
    <div className="editor">
      <header className="editor-header">
        <button type="button" className="btn ghost" onClick={() => goTo('/')}>
          ← Projects
        </button>
        <div className="editor-title">
          <input
            className="project-name-input"
            value={project.name}
            onChange={(event) =>
              modify((current) => ({ ...current, name: event.target.value }))
            }
          />
          <span className="format-chip">{meta.name}</span>
        </div>
        <div className="header-actions">
          <span className={`save-status ${saveState}`}>{saveLabel}</span>
          <button
            type="button"
            className="btn primary"
            onClick={() => void saveProject()}
            disabled={saveState === 'saving'}
          >
            Save
          </button>
        </div>
      </header>

      {notice ? <div className="editor-alert">{notice}</div> : null}

      {project.kind === 'start-segment-tail' ? (
        <StartSegmentTailEditor
          project={project}
          onChangeConfig={(config) =>
            modify((current) =>
              current.kind === 'start-segment-tail'
                ? { ...current, startSegmentTail: config }
                : current,
            )
          }
          onUploadFile={uploadFile}
          onImportUrl={importMedia}
          onAttachCommon={attachCommonMedia}
          uploading={uploading}
          onUploadFiles={uploadFiles}
          mediaError={mediaError}
          jobs={jobs}
          starting={starting}
          renderError={renderError}
          onRender={handleRender}
        />
      ) : (
      <div className="editor-body">
        <div className="editor-left">
          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Event settings</h3>
                <p className="card-subtitle">{meta.description}</p>
              </div>
              <span className="format-chip">{meta.name}</span>
            </div>
            <div className="card-body">
              <div className="field-grid">
                {meta.fields.map((field) => (
                  <FormField key={field.key} label={field.label}>
                    {field.type === 'textarea' ? (
                      <textarea
                        rows={2}
                        value={project.formatProps[field.key] ?? ''}
                        placeholder={field.placeholder}
                        onChange={(event) => updateFormatProp(field.key, event.target.value)}
                      />
                    ) : (
                      <input
                        type={field.type === 'date' ? 'date' : 'text'}
                        value={project.formatProps[field.key] ?? ''}
                        placeholder={field.placeholder}
                        onChange={(event) => updateFormatProp(field.key, event.target.value)}
                      />
                    )}
                  </FormField>
                ))}
              </div>

              <div className="subsection">
                <div className="section-row">
                  <span className="field-label">Theme</span>
                  <button type="button" className="btn small ghost" onClick={resetTheme}>
                    Reset to format theme
                  </button>
                </div>
                <div className="field-grid">
                  <FormField label="Background">
                    <input
                      type="color"
                      value={project.theme.background}
                      onChange={(event) => updateTheme('background', event.target.value)}
                    />
                  </FormField>
                  <FormField label="Text">
                    <input
                      type="color"
                      value={project.theme.foreground}
                      onChange={(event) => updateTheme('foreground', event.target.value)}
                    />
                  </FormField>
                  <FormField label="Accent">
                    <input
                      type="color"
                      value={project.theme.accent}
                      onChange={(event) => updateTheme('accent', event.target.value)}
                    />
                  </FormField>
                  <FormField label="Secondary">
                    <input
                      type="color"
                      value={project.theme.secondary}
                      onChange={(event) => updateTheme('secondary', event.target.value)}
                    />
                  </FormField>
                </div>
              </div>
            </div>
          </section>

          <MediaLibrary
            project={project}
            uploading={uploading}
            onUploadFiles={uploadFiles}
            onImportUrl={importMedia}
            onAttachCommon={attachCommonMedia}
            error={mediaError ?? undefined}
          />

          <SegmentEditor
            project={project}
            segment={project.opening}
            title="Common opening"
            onChange={(segment) => updateOpening(segment as OpeningSegment)}
            onUploadFile={uploadFile}
            onImportUrl={importMedia}
          />

          <div className="section-heading">
            <h2>
              Sponsor segments <span className="count">{project.sponsors.length}</span>
            </h2>
            <button type="button" className="btn small primary" onClick={addSponsor}>
              + Add sponsor
            </button>
          </div>

          {project.sponsors.length === 0 ? (
            <section className="card">
              <div className="card-body">
                <p className="empty">
                  Add sponsors to build the middle of the video. Each sponsor becomes one segment.
                </p>
              </div>
            </section>
          ) : (
            project.sponsors.map((sponsor, index) => (
              <SegmentEditor
                key={sponsor.id}
                project={project}
                segment={sponsor}
                title={`Sponsor ${index + 1}${sponsor.sponsorName ? ` · ${sponsor.sponsorName}` : ''}`}
                actions={
                  <>
                    <button
                      type="button"
                      className="btn small ghost"
                      onClick={() => moveSponsor(index, -1)}
                      disabled={index === 0}
                      title="Move up"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="btn small ghost"
                      onClick={() => moveSponsor(index, 1)}
                      disabled={index === project.sponsors.length - 1}
                      title="Move down"
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="btn small danger"
                      onClick={() => removeSponsor(index)}
                    >
                      Remove
                    </button>
                  </>
                }
                onChange={(segment) => updateSponsor(index, segment as SponsorSegment)}
                onUploadFile={uploadFile}
                onImportUrl={importMedia}
              />
            ))
          )}

          <SegmentEditor
            project={project}
            segment={project.closing}
            title="Common closing"
            onChange={(segment) => updateClosing(segment as ClosingSegment)}
            onUploadFile={uploadFile}
            onImportUrl={importMedia}
          />
        </div>

        <aside className="editor-right">
          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Preview</h3>
                <p className="card-subtitle">{previewLabel}</p>
              </div>
            </div>
            <div className="card-body">
              <label className="field compact">
                <span className="field-label">Preview mode</span>
                <select
                  value={sponsorPreview ? previewMode : 'combined'}
                  onChange={(event) => setPreviewMode(event.target.value)}
                >
                  <option value="combined">Combined video</option>
                  {project.sponsors.map((sponsor, index) => (
                    <option key={sponsor.id} value={sponsor.id}>
                      Sponsor {index + 1}: {sponsor.sponsorName}
                    </option>
                  ))}
                </select>
              </label>
              <div className="player-wrap">
                <Player
                  component={VideoComposition}
                  inputProps={{ project: previewProject ?? project }}
                  durationInFrames={previewDuration}
                  compositionWidth={previewDimensions.width}
                  compositionHeight={previewDimensions.height}
                  fps={project.fps}
                  controls
                  loop
                  acknowledgeRemotionLicense
                  style={{ width: '100%', height: '100%' }}
                />
              </div>
              <div className="preview-meta">
                <span>
                  {previewDimensions.width} × {previewDimensions.height}
                </span>
                <span>{project.fps} fps</span>
                <span>{formatClock(previewDuration / project.fps)}</span>
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h3 className="card-title">Timeline</h3>
                <p className="card-subtitle">
                  Combined duration {formatClock(combinedDuration / project.fps)}
                </p>
              </div>
            </div>
            <div className="card-body">
              <TimelineStrip project={project} />
            </div>
          </section>

          <RenderPanel
            jobs={jobs}
            sponsorCount={project.sponsors.length}
            starting={starting}
            error={renderError}
            onRender={handleRender}
          />
        </aside>
      </div>
      )}
    </div>
  )
}
