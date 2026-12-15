import { useEffect, useMemo, useRef, useState } from 'react'
import type React from 'react'
import { Player } from '@remotion/player'
import type { PlayerRef } from '@remotion/player'
import {
  buildStartSegmentTailTimeline,
  createStartSegmentTailSponsor,
  getStartSegmentTailDurationInFrames,
  getStartSegmentTailIssues,
  getStartSegmentTailSponsors,
} from '../../../shared/start-segment-tail'
import type { RenderJob, RenderMode } from '../../../shared/jobs'
import { formatClock } from '../../../shared/media'
import {
  getMediaMaxFrames,
  getProjectRenderDimensions,
  type StartSegmentTailConfig,
  type StartSegmentTailProject,
  type StartSegmentTailSponsor,
  type MediaAsset,
} from '../../../shared/project'
import { FormField } from '../editor/FormField'
import { MediaLibrary } from '../editor/MediaLibrary'
import { RenderPanel } from '../editor/RenderPanel'
import { TimeDisplay } from '../editor/TimeDisplay'
import { TimeValueInput } from '../editor/TimeValueInput'
import { VideoComposition } from '../../engine/VideoComposition'
import { StartSegmentTailSponsorEditor } from './StartSegmentTailSponsorEditor'
import { BasePreviewPanel } from './BasePreviewPanel'
import { MediaPicker } from './MediaPicker'

export const StartSegmentTailEditor: React.FC<{
  project: StartSegmentTailProject
  onChangeConfig: (config: StartSegmentTailConfig) => void
  onUploadFile: (file: File) => Promise<MediaAsset>
  onImportUrl?: (url: string) => Promise<MediaAsset>
  onAttachCommon?: (mediaId: string) => Promise<MediaAsset>
  uploading: boolean
  onUploadFiles: (files: File[]) => Promise<void>
  mediaError?: string | null
  jobs: RenderJob[]
  starting: RenderMode | null
  renderError: string | null
  onRender: (mode: RenderMode) => void
}> = ({
  project,
  onChangeConfig,
  onUploadFile,
  onImportUrl,
  onAttachCommon,
  uploading,
  onUploadFiles,
  mediaError,
  jobs,
  starting,
  renderError,
  onRender,
}) => {
  const [previewSponsorId, setPreviewSponsorId] = useState<string | undefined>()
  const [playheadFormat, setPlayheadFormat] = useState<'hh-mm-ss' | 'mm-ss'>('mm-ss')
  const [previewMode, setPreviewMode] = useState<'base' | 'composed'>('base')
  const [baseFrame, setBaseFrame] = useState(0)
  const basePlayerRef = useRef<PlayerRef>(null)
  const config = project.startSegmentTail
  const baseMedia = project.startSegmentTail.baseVideoMediaId
    ? project.media.find(
        (media) => media.id === project.startSegmentTail.baseVideoMediaId && media.kind === 'video',
      )
    : undefined
  const baseMax = getMediaMaxFrames(baseMedia, project.fps)
  const [editedBlankSponsor, setEditedBlankSponsor] =
    useState<StartSegmentTailSponsor | null>(null)
  const derivedBlankSponsor = useMemo(() => {
    const last = config.sponsors[config.sponsors.length - 1]
    return {
      ...createStartSegmentTailSponsor(config.sponsors.length, project.fps),
      name: '',
      segment: {
        startFrame: last ? last.segment.endFrame : config.head.endFrame,
        endFrame: 0,
      },
    }
  }, [config.head.endFrame, config.sponsors, project.fps])
  const blankSponsor = editedBlankSponsor ?? derivedBlankSponsor
  const activeSponsors = getStartSegmentTailSponsors(project)
  const activeSponsor =
    activeSponsors.find((sponsor) => sponsor.id === previewSponsorId) ??
    activeSponsors[0]
  const timeline = activeSponsor
    ? buildStartSegmentTailTimeline(project, activeSponsor.id)
    : []
  const duration = activeSponsor
    ? getStartSegmentTailDurationInFrames(project, activeSponsor.id)
    : 0
  const outputDimensions = getProjectRenderDimensions(project, activeSponsor?.id)
  const issues = getStartSegmentTailIssues(project, { forRender: true })
  const fatal = issues.filter((issue) => issue.severity === 'fatal')
  const warnings = issues.filter((issue) => issue.severity === 'warning')
  const blockedReason =
    fatal.length > 0
      ? `Fix ${fatal.length} blocking issue${fatal.length === 1 ? '' : 's'} before rendering. ${fatal[0].message}`
      : null

  const seekBasePlayhead = (frame: number) => {
    basePlayerRef.current?.seekTo(frame)
  }

  const capturePlayheadFrame = (): number | null => {
    const frame = basePlayerRef.current?.getCurrentFrame()
    return typeof frame === 'number' ? frame : null
  }

  const outputPlayerRef = useRef<PlayerRef>(null)
  const [outputFrame, setOutputFrame] = useState(0)

  useEffect(() => {
    const player = outputPlayerRef.current
    if (!player) {
      return
    }
    const handler = (event: { detail: { frame: number } }) => {
      setOutputFrame(event.detail.frame)
    }
    player.addEventListener('frameupdate', handler)
    return () => {
      player.removeEventListener('frameupdate', handler)
    }
  }, [previewMode, activeSponsor?.id])

  const patch = (value: Partial<StartSegmentTailConfig>) => {
    onChangeConfig({ ...config, ...value })
  }

  const updateSponsor = (index: number, sponsor: StartSegmentTailSponsor) => {
    patch({
      sponsors: config.sponsors.map((item, itemIndex) =>
        itemIndex === index ? sponsor : item,
      ),
    })
  }

  const updateBaseVideo = (baseVideoMediaId?: string, asset?: MediaAsset) => {
    const media =
      asset ??
      project.media.find(
        (item) => item.id === baseVideoMediaId && item.kind === 'video',
      )
    const nextBaseMax = getMediaMaxFrames(media, project.fps)
    if (nextBaseMax === undefined) {
      patch({ baseVideoMediaId })
      return
    }
    patch({
      baseVideoMediaId,
      tail: {
        ...config.tail,
        endFrame: nextBaseMax,
        startFrame: Math.min(config.tail.startFrame, Math.max(0, nextBaseMax - 1)),
      },
    })
  }

  const updateBlankSponsor = (sponsor: StartSegmentTailSponsor) => {
    const { startFrame, endFrame } = sponsor.segment
    if (
      Number.isFinite(startFrame) &&
      Number.isFinite(endFrame) &&
      endFrame > startFrame
    ) {
      patch({ sponsors: [...config.sponsors, sponsor] })
      setEditedBlankSponsor(null)
      return
    }
    setEditedBlankSponsor(sponsor)
  }

  const removeSponsor = (index: number) => {
    const sponsor = config.sponsors[index]
    if (
      !sponsor ||
      !window.confirm(`Remove "${sponsor.name || `Sponsor ${index + 1}`}"?`)
    ) {
      return
    }
    patch({
      sponsors: config.sponsors.filter((_, itemIndex) => itemIndex !== index),
    })
  }

  const moveSponsor = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= config.sponsors.length) {
      return
    }
    const sponsors = [...config.sponsors]
    const [moved] = sponsors.splice(index, 1)
    sponsors.splice(target, 0, moved)
    patch({ sponsors })
  }

  return (
    <div className="editor-body">
      <div className="editor-left">
      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Start · Segment · Tail setup</h3>
            <p className="card-subtitle">
              Every sponsor video is cut from one base video with a shared start and tail.
            </p>
          </div>
        </div>
        <div className="card-body">
          <div className="field-grid">
            <MediaPicker
              project={project}
              kind="video"
              label="Base video"
              value={config.baseVideoMediaId}
              onChange={updateBaseVideo}
              onUploadFile={onUploadFile}
              onImportUrl={onImportUrl}
              noneLabel="Choose the base video"
            />
            <FormField label="Card label" hint="Shown above the sponsor name on photo cards.">
              <input
                value={config.cardLabel}
                placeholder="Start · Segment · Tail"
                onChange={(event) => patch({ cardLabel: event.target.value })}
              />
            </FormField>
          </div>

          <div className="subsection">
            <span className="field-label">Shared start and tail</span>
            <div className="field-grid">
              <FormField
                label="Start from"
                hint={baseMax ? `Base: ${(baseMax / project.fps).toFixed(1)}s` : undefined}
              >
                <TimeValueInput
                  valueFrame={config.head.startFrame}
                  fps={project.fps}
                  maxFrame={baseMax}
                  onChange={(startFrame) =>
                    patch({ head: { ...config.head, startFrame } })
                  }
                  onCapturePlayhead={() => capturePlayheadFrame()}
                  onSeekPlayhead={seekBasePlayhead}
                />
              </FormField>
              <FormField label="Start until">
                <TimeValueInput
                  valueFrame={config.head.endFrame}
                  fps={project.fps}
                  maxFrame={baseMax}
                  minFrame={config.head.startFrame + 1}
                  onChange={(endFrame) =>
                    patch({ head: { ...config.head, endFrame } })
                  }
                  onCapturePlayhead={() => capturePlayheadFrame()}
                  onSeekPlayhead={seekBasePlayhead}
                />
              </FormField>
              <FormField label="Tail start">
                <TimeValueInput
                  valueFrame={config.tail.startFrame}
                  fps={project.fps}
                  maxFrame={baseMax}
                  onChange={(startFrame) =>
                    patch({ tail: { ...config.tail, startFrame } })
                  }
                  onCapturePlayhead={() => capturePlayheadFrame()}
                  onSeekPlayhead={seekBasePlayhead}
                />
              </FormField>
              <FormField
                label="Tail end"
                hint={baseMax ? 'Defaults to the base video length.' : undefined}
              >
                <TimeValueInput
                  valueFrame={config.tail.endFrame}
                  fps={project.fps}
                  maxFrame={baseMax}
                  minFrame={config.tail.startFrame + 1}
                  onChange={(endFrame) =>
                    patch({ tail: { ...config.tail, endFrame } })
                  }
                  onCapturePlayhead={() => capturePlayheadFrame()}
                  onSeekPlayhead={seekBasePlayhead}
                />
              </FormField>
            </div>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Shared assets</h3>
            <p className="card-subtitle">
              Logo, card background, music and the default voice track.
            </p>
          </div>
        </div>
        <div className="card-body">
          <div className="field-grid">
            <MediaPicker
              project={project}
              kind="image"
              label="Logo"
              value={config.logoMediaId}
              onChange={(logoMediaId) => patch({ logoMediaId })}
              onUploadFile={onUploadFile}
              noneLabel="No logo"
            />
            <MediaPicker
              project={project}
              kind="video"
              label="Card background"
              value={config.cardBackgroundMediaId}
              onChange={(cardBackgroundMediaId) => patch({ cardBackgroundMediaId })}
              onUploadFile={onUploadFile}
              onImportUrl={onImportUrl}
              noneLabel="Theme gradient"
            />
            <MediaPicker
              project={project}
              kind="audio"
              label="Background music"
              value={config.backgroundMusic.mediaId}
              onChange={(mediaId) =>
                patch({ backgroundMusic: { ...config.backgroundMusic, mediaId } })
              }
              onUploadFile={onUploadFile}
              noneLabel="No music"
            />
            <MediaPicker
              project={project}
              kind="audio"
              label="Shared voice"
              value={config.voice.mediaId}
              onChange={(mediaId) => patch({ voice: { ...config.voice, mediaId } })}
              onUploadFile={onUploadFile}
              noneLabel="No shared voice"
            />
          </div>

          <div className="field-grid">
            <FormField label="Music volume">
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={config.backgroundMusic.volume}
                onChange={(event) =>
                  patch({
                    backgroundMusic: {
                      ...config.backgroundMusic,
                      volume: Number(event.target.value),
                    },
                  })
                }
              />
            </FormField>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={config.backgroundMusic.loop ?? true}
                onChange={(event) =>
                  patch({
                    backgroundMusic: {
                      ...config.backgroundMusic,
                      loop: event.target.checked,
                    },
                  })
                }
              />
              Loop background music
            </label>
            <FormField label="Shared voice volume">
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={config.voice.volume}
                onChange={(event) =>
                  patch({ voice: { ...config.voice, volume: Number(event.target.value) } })
                }
              />
            </FormField>
          </div>
        </div>
      </section>

      <MediaLibrary
        project={project}
        uploading={uploading}
        onUploadFiles={onUploadFiles}
        onImportUrl={onImportUrl}
        onAttachCommon={onAttachCommon}
        error={mediaError ?? undefined}
      />

      <div className="section-heading">
        <h2>
          Sponsors <span className="count">{config.sponsors.length}</span>
        </h2>
      </div>
      <p className="field-hint">
        Fill in a sponsor's Video part end to add it. The next blank card appears
        automatically.
      </p>

      {config.sponsors.map((sponsor, index) => (
        <StartSegmentTailSponsorEditor
          key={sponsor.id}
          project={project}
          sponsor={sponsor}
          index={index}
          sponsorCount={config.sponsors.length}
          onChange={(value) => updateSponsor(index, value)}
          onRemove={() => removeSponsor(index)}
          onMove={(direction) => moveSponsor(index, direction)}
          onUploadFile={onUploadFile}
          capturePlayhead={() => capturePlayheadFrame()}
          seekPlayhead={seekBasePlayhead}
        />
      ))}

      <StartSegmentTailSponsorEditor
        key={blankSponsor.id}
        project={project}
        sponsor={blankSponsor}
        index={config.sponsors.length}
        sponsorCount={config.sponsors.length}
        isPlaceholder
        onChange={updateBlankSponsor}
        onRemove={() => undefined}
        onMove={() => undefined}
        onUploadFile={onUploadFile}
        capturePlayhead={() => capturePlayheadFrame()}
        seekPlayhead={seekBasePlayhead}
      />

      <section className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Render checks</h3>
            <p className="card-subtitle">
              Active sponsors: {activeSponsors.length} · drafts skipped
            </p>
          </div>
        </div>
        <div className="card-body">
          {issues.length === 0 ? (
            <p className="empty small">Everything looks ready to render.</p>
          ) : (
            <ul className="issue-list">
              {issues.map((issue, index) => (
                <li key={`${issue.severity}-${index}`} className={`issue ${issue.severity}`}>
                  <span className={`badge ${issue.severity === 'fatal' ? 'warn' : 'text'}`}>
                    {issue.severity}
                  </span>
                  <span>{issue.message}</span>
                </li>
              ))}
            </ul>
          )}
          {fatal.length === 0 && warnings.length > 0 ? (
            <p className="field-hint">Warnings do not block rendering.</p>
          ) : null}
        </div>
      </section>
      </div>

      <aside className="editor-right">
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Preview</h3>
              <p className="card-subtitle">Shared start + sponsor + shared tail</p>
            </div>
          </div>
          <div className="card-body">
            <div className="preview-tabs" role="tablist">
              <button
                type="button"
                className={`preview-tab ${previewMode === 'base' ? 'active' : ''}`}
                onClick={() => setPreviewMode('base')}
              >
                Base video
              </button>
              <button
                type="button"
                className={`preview-tab ${previewMode === 'composed' ? 'active' : ''}`}
                onClick={() => setPreviewMode('composed')}
              >
                Composed output
              </button>
            </div>

            {previewMode === 'base' ? (
              <BasePreviewPanel
                project={project}
                playheadFrame={baseFrame}
                onFrameUpdate={setBaseFrame}
                playerRef={basePlayerRef}
                onSeek={seekBasePlayhead}
                format={playheadFormat}
                onFormatChange={setPlayheadFormat}
              />
            ) : null}

            {previewMode === 'composed' ? (
            <label className="field compact">
              <span className="field-label">Preview sponsor</span>
              <select
                value={activeSponsor?.id ?? ''}
                onChange={(event) => setPreviewSponsorId(event.target.value)}
                disabled={activeSponsors.length === 0}
              >
                {activeSponsors.length === 0 ? (
                  <option value="">No active sponsors</option>
                ) : null}
                {activeSponsors.map((sponsor, index) => (
                  <option key={sponsor.id} value={sponsor.id}>
                    {index + 1}. {sponsor.name || 'Untitled sponsor'}
                  </option>
                ))}
              </select>
            </label>
            ) : null}
            {previewMode === 'composed' && activeSponsor ? (
              <>
                <div className="player-wrap">
                  <Player
                    ref={outputPlayerRef}
                    component={VideoComposition}
                    inputProps={{ project, sponsorId: activeSponsor.id }}
                    durationInFrames={Math.max(1, duration)}
                    compositionWidth={outputDimensions.width}
                    compositionHeight={outputDimensions.height}
                    fps={project.fps}
                    controls
                    loop
                    acknowledgeRemotionLicense
                    style={{ width: '100%', height: '100%' }}
                  />
                </div>
                <TimeDisplay frame={outputFrame} fps={project.fps} format={playheadFormat} />
                <div className="playhead-toggle">
                  <button
                    type="button"
                    className="btn small ghost"
                    onClick={() =>
                      setPlayheadFormat((prev) =>
                        prev === 'mm-ss' ? 'hh-mm-ss' : 'mm-ss'
                      )
                    }
                    title={`Toggle format: ${playheadFormat === 'mm-ss' ? 'hh:mm:ss' : 'mm:ss'}`}
                  >
                    {playheadFormat === 'hh-mm-ss' ? 'hh:mm:ss' : 'mm:ss'}
                  </button>
                </div>
                <div className="preview-meta">
                  <span>
                    {outputDimensions.width} × {outputDimensions.height}
                  </span>
                  <span>{project.fps} fps</span>
                  <span>{formatClock(duration / project.fps)}</span>
                </div>
              </>
            ) : previewMode === 'composed' ? (
              <p className="empty small">
                Add a non-draft sponsor to preview. Draft sponsors are skipped.
              </p>
            ) : null}
          </div>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Timeline</h3>
              <p className="card-subtitle">
                {activeSponsor
                  ? `${activeSponsor.name || 'Untitled sponsor'} · ${formatClock(duration / project.fps)}`
                  : 'No active sponsor'}
              </p>
            </div>
          </div>
          <div className="card-body">
            {timeline.length > 0 ? (
              <div className="timeline-wrap">
                <div className="timeline">
                  {timeline.map((item) => (
                    <div
                      className={`timeline-item ${item.kind}`}
                      key={item.id}
                      style={{ flexGrow: Math.max(1, item.durationInFrames) }}
                    >
                      <span>
                        {item.kind === 'card'
                          ? item.hold?.cardName || 'Name card'
                          : item.kind === 'head'
                            ? 'Shared start'
                            : item.kind === 'tail'
                              ? 'Shared tail'
                              : 'Base footage'}
                      </span>
                      <em>{(item.durationInFrames / project.fps).toFixed(1)}s</em>
                    </div>
                  ))}
                </div>
                <div className="timeline-meta">
                  <span>{timeline.length} blocks</span>
                  <span>{formatClock(duration / project.fps)} total</span>
                </div>
              </div>
            ) : (
              <p className="empty small">Add a sponsor to build the timeline.</p>
            )}
          </div>
        </section>

        <RenderPanel
          jobs={jobs}
          sponsorCount={activeSponsors.length}
          starting={starting}
          error={renderError}
          onRender={onRender}
          individualOnly
          blockedReason={blockedReason}
        />
      </aside>
    </div>
  )
}
