import { useState } from 'react'
import type React from 'react'
import { CollapsibleCard } from '../editor/CollapsibleCard'
import { FormField } from '../editor/FormField'
import { TimeValueInput } from '../editor/TimeValueInput'
import { MediaPicker } from './MediaPicker'
import {
  createId,
  getMediaById,
  getMediaMaxFrames,
  type Id,
  type MediaAsset,
  type StartSegmentTailConfig,
  type StartSegmentTailMediaInsert,
  type StartSegmentTailProject,
} from '../../../shared/project'

type Scope = 'head' | 'tail'

interface Draft {
  mediaId?: Id
  startFrame: number
  durationInFrames: number
}

export const HeadTailMediaEditor: React.FC<{
  project: StartSegmentTailProject
  config: StartSegmentTailConfig
  onChange: (scope: Scope, inserts: StartSegmentTailMediaInsert[]) => void
  onUploadFile: (file: File) => Promise<MediaAsset>
  capturePlayhead: () => number | null
  seekPlayhead: (frame: number) => void
}> = ({ project, config, onChange, onUploadFile, capturePlayhead, seekPlayhead }) => {
  const fps = project.fps
  const rangeFor = (scope: Scope) => (scope === 'head' ? config.head : config.tail)
  const itemsFor = (scope: Scope) =>
    (scope === 'head' ? config.headMedia : config.tailMedia) ?? []
  const spanFor = (scope: Scope) => {
    const range = rangeFor(scope)
    const span = range.endFrame - range.startFrame
    return Number.isFinite(span) ? Math.max(0, Math.floor(span)) : 0
  }
  const defaultDraft = (scope: Scope): Draft => {
    const span = spanFor(scope)
    return {
      startFrame: 0,
      durationInFrames: Math.max(1, Math.min(3 * fps, span || 3 * fps)),
    }
  }
  const [drafts, setDrafts] = useState<Record<Scope, Draft>>(() => ({
    head: defaultDraft('head'),
    tail: defaultDraft('tail'),
  }))

  const maxDurationFor = (
    scope: Scope,
    media: MediaAsset | undefined,
    startFrame: number,
  ): number => {
    const span = spanFor(scope)
    const remaining = Math.max(0, span - Math.max(0, startFrame))
    const mediaMax =
      media?.kind === 'video' ? getMediaMaxFrames(media, fps) : undefined
    return Math.max(0, Math.min(remaining, mediaMax ?? remaining))
  }

  const mediaFor = (mediaId: Id | undefined): MediaAsset | undefined =>
    getMediaById(project, mediaId)

  const itemError = (
    scope: Scope,
    item: Pick<StartSegmentTailMediaInsert, 'id' | 'mediaId' | 'startFrame' | 'durationInFrames'>,
    otherItems: StartSegmentTailMediaInsert[],
    excludeId?: Id,
  ): string | null => {
    const span = spanFor(scope)
    if (span <= 0) {
      return `Set valid shared ${scope} start and end times first.`
    }
    if (!item.mediaId) {
      return 'Choose an image or video.'
    }
    const media = mediaFor(item.mediaId)
    if (!media) {
      return 'The selected media is missing from the media library.'
    }
    if (media.kind !== 'image' && media.kind !== 'video') {
      return 'Choose an image or video.'
    }
    if (!Number.isFinite(item.startFrame) || !Number.isInteger(item.startFrame)) {
      return 'Start must be a whole frame.'
    }
    if (item.startFrame < 0 || item.startFrame >= span) {
      return `Start must be between 0 and ${(Math.max(0, span - 1) / fps).toFixed(2)}s.`
    }
    if (
      !Number.isFinite(item.durationInFrames) ||
      !Number.isInteger(item.durationInFrames) ||
      item.durationInFrames <= 0
    ) {
      return 'Duration must be greater than zero.'
    }
    const endFrame = item.startFrame + item.durationInFrames
    if (endFrame > span) {
      return `Must finish inside the ${scope} clip (${(span / fps).toFixed(2)}s available).`
    }
    if (media.kind === 'video') {
      const mediaFrames = getMediaMaxFrames(media, fps)
      if (mediaFrames !== undefined && item.durationInFrames > mediaFrames) {
        return `Longer than the selected video (${(mediaFrames / fps).toFixed(2)}s available).`
      }
    }
    for (const other of otherItems) {
      if (other.id === excludeId) {
        continue
      }
      if (
        !Number.isFinite(other.startFrame) ||
        !Number.isFinite(other.durationInFrames)
      ) {
        continue
      }
      const otherEnd = other.startFrame + other.durationInFrames
      if (item.startFrame < otherEnd && endFrame > other.startFrame) {
        return 'Overlaps another item in this clip.'
      }
    }
    return null
  }

  const captureStart = (scope: Scope): number | null => {
    const frame = capturePlayhead()
    if (frame === null || !Number.isFinite(frame)) {
      return null
    }
    const span = spanFor(scope)
    const range = rangeFor(scope)
    return Math.max(
      0,
      Math.min(Math.max(0, span - 1), Math.round(frame - range.startFrame)),
    )
  }

  const updateDraft = (scope: Scope, patch: Partial<Draft>) => {
    setDrafts((current) => ({
      ...current,
      [scope]: { ...current[scope], ...patch },
    }))
  }

  const setDraftMedia = (
    scope: Scope,
    mediaId: string | undefined,
    asset?: MediaAsset,
  ) => {
    const draft = drafts[scope]
    if (!mediaId) {
      updateDraft(scope, { mediaId: undefined })
      return
    }
    const media = asset ?? mediaFor(mediaId)
    const span = spanFor(scope)
    const startFrame = Math.max(0, Math.min(draft.startFrame, Math.max(0, span - 1)))
    const maxDuration = maxDurationFor(scope, media, startFrame)
    const fallback = media?.kind === 'video' ? maxDuration : 3 * fps
    updateDraft(scope, {
      mediaId,
      startFrame,
      durationInFrames: Math.max(1, Math.min(fallback, Math.max(1, maxDuration))),
    })
  }

  const setDraftStart = (scope: Scope, startFrame: number) => {
    const draft = drafts[scope]
    const media = mediaFor(draft.mediaId)
    const maxDuration = maxDurationFor(scope, media, startFrame)
    updateDraft(scope, {
      startFrame,
      durationInFrames: Math.max(
        1,
        Math.min(draft.durationInFrames, Math.max(1, maxDuration)),
      ),
    })
  }

  const addDraft = (scope: Scope) => {
    const draft = drafts[scope]
    const items = itemsFor(scope)
    const error = itemError(
      scope,
      {
        id: '',
        mediaId: draft.mediaId,
        startFrame: draft.startFrame,
        durationInFrames: draft.durationInFrames,
      },
      items,
    )
    if (!draft.mediaId || error) {
      return
    }
    onChange(scope, [
      ...items,
      {
        id: createId(),
        mediaId: draft.mediaId,
        startFrame: draft.startFrame,
        durationInFrames: draft.durationInFrames,
      },
    ])
    setDrafts((current) => ({ ...current, [scope]: defaultDraft(scope) }))
  }

  const updateItem = (
    scope: Scope,
    itemId: Id,
    patch: Partial<StartSegmentTailMediaInsert>,
  ) => {
    onChange(
      scope,
      itemsFor(scope).map((item) =>
        item.id === itemId ? { ...item, ...patch } : item,
      ),
    )
  }

  const updateItemMedia = (
    scope: Scope,
    item: StartSegmentTailMediaInsert,
    mediaId: string | undefined,
    asset?: MediaAsset,
  ) => {
    if (!mediaId) {
      updateItem(scope, item.id, { mediaId: undefined })
      return
    }
    const media = asset ?? mediaFor(mediaId)
    const span = spanFor(scope)
    const startFrame = Math.max(
      0,
      Math.min(item.startFrame, Math.max(0, span - 1)),
    )
    const maxDuration = maxDurationFor(scope, media, startFrame)
    updateItem(scope, item.id, {
      mediaId,
      startFrame,
      durationInFrames: Math.max(
        1,
        Math.min(item.durationInFrames, Math.max(1, maxDuration)),
      ),
    })
  }

  const updateItemStart = (
    scope: Scope,
    item: StartSegmentTailMediaInsert,
    startFrame: number,
  ) => {
    const media = mediaFor(item.mediaId)
    const maxDuration = maxDurationFor(scope, media, startFrame)
    updateItem(scope, item.id, {
      startFrame,
      durationInFrames: Math.max(
        1,
        Math.min(item.durationInFrames, Math.max(1, maxDuration)),
      ),
    })
  }

  const removeItem = (scope: Scope, itemId: Id) => {
    onChange(
      scope,
      itemsFor(scope).filter((item) => item.id !== itemId),
    )
  }

  const renderScope = (scope: Scope) => {
    const label = scope === 'head' ? 'Shared head' : 'Shared tail'
    const items = itemsFor(scope)
    const range = rangeFor(scope)
    const span = spanFor(scope)
    const draft = drafts[scope]
    const draftMedia = mediaFor(draft.mediaId)
    const draftMaxDuration = Math.max(
      1,
      maxDurationFor(scope, draftMedia, draft.startFrame),
    )
    const draftError = draft.mediaId
      ? itemError(
          scope,
          {
            id: '',
            mediaId: draft.mediaId,
            startFrame: draft.startFrame,
            durationInFrames: draft.durationInFrames,
          },
          items,
        )
      : null

    return (
      <div className="head-tail-media-scope" key={scope}>
        <div className="head-tail-scope-header">
          <h4>{label}</h4>
          <span className="count">{items.length}</span>
        </div>
        {span <= 0 ? (
          <p className="inline-error">
            Set a valid shared {scope} range before adding media.
          </p>
        ) : null}
        {items.length > 0 ? (
          <div className="media-insert-list">
            {items.map((item) => {
              const media = mediaFor(item.mediaId)
              const itemMaxDuration = Math.max(
                1,
                maxDurationFor(scope, media, item.startFrame),
              )
              const error = itemError(scope, item, items, item.id)
              return (
                <div className="media-insert-item" key={item.id}>
                  <div className="media-insert-fields">
                    <MediaPicker
                      project={project}
                      kind={['image', 'video']}
                      label="Image or video"
                      value={item.mediaId}
                      onChange={(mediaId, asset) =>
                        updateItemMedia(scope, item, mediaId, asset)
                      }
                      onUploadFile={onUploadFile}
                      noneLabel="Choose media"
                    />
                    <FormField label="Start">
                      <TimeValueInput
                        valueFrame={item.startFrame}
                        fps={fps}
                        maxFrame={Math.max(0, span - 1)}
                        onChange={(frame) => updateItemStart(scope, item, frame)}
                        onCapturePlayhead={() => captureStart(scope)}
                        onSeekPlayhead={(frame) =>
                          seekPlayhead(range.startFrame + frame)
                        }
                      />
                    </FormField>
                    <FormField label="Duration">
                      <TimeValueInput
                        valueFrame={item.durationInFrames}
                        fps={fps}
                        minFrame={1}
                        maxFrame={itemMaxDuration}
                        onChange={(frame) =>
                          updateItem(scope, item.id, { durationInFrames: frame })
                        }
                      />
                    </FormField>
                  </div>
                  <button
                    type="button"
                    className="btn small danger"
                    onClick={() => removeItem(scope, item.id)}
                  >
                    Remove
                  </button>
                  {error ? <p className="inline-error">{error}</p> : null}
                </div>
              )
            })}
          </div>
        ) : (
          <p className="empty small">No {scope} media added yet.</p>
        )}

        <div className="media-insert-add">
          <div className="media-insert-add-title">Add to {label.toLowerCase()}</div>
          <div className="media-insert-fields">
            <MediaPicker
              project={project}
              kind={['image', 'video']}
              label="Image or video"
              value={draft.mediaId}
              onChange={(mediaId, asset) => setDraftMedia(scope, mediaId, asset)}
              onUploadFile={onUploadFile}
              noneLabel="Choose media"
            />
            <FormField label="Start">
              <TimeValueInput
                valueFrame={draft.startFrame}
                fps={fps}
                maxFrame={Math.max(0, span - 1)}
                onChange={(frame) => setDraftStart(scope, frame)}
                onCapturePlayhead={() => captureStart(scope)}
                onSeekPlayhead={(frame) => seekPlayhead(range.startFrame + frame)}
              />
            </FormField>
            <FormField label="Duration">
              <TimeValueInput
                valueFrame={draft.durationInFrames}
                fps={fps}
                minFrame={1}
                maxFrame={draftMaxDuration}
                onChange={(frame) => updateDraft(scope, { durationInFrames: frame })}
              />
            </FormField>
          </div>
          {draftError ? <p className="inline-error">{draftError}</p> : null}
          <button
            type="button"
            className="btn small primary"
            onClick={() => addDraft(scope)}
            disabled={!draft.mediaId || Boolean(draftError) || span <= 0}
          >
            Add {scope} media
          </button>
        </div>
      </div>
    )
  }

  const headCount = itemsFor('head').length
  const tailCount = itemsFor('tail').length

  return (
    <CollapsibleCard
      title="Head & tail media"
      subtitle="Full-screen images or videos inside the shared head and tail."
      collapsedSummary={`Head: ${headCount} · Tail: ${tailCount}`}
      defaultCollapsed
    >
      {renderScope('head')}
      {renderScope('tail')}
    </CollapsibleCard>
  )
}
