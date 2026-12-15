import type React from 'react'
import { FormField } from '../editor/FormField'
import { TimeValueInput } from '../editor/TimeValueInput'
import { CollapsibleField } from '../editor/CollapsibleField'
import { createStartSegmentTailPhotoHold } from '../../../shared/start-segment-tail'
import {
  getMediaById,
  getMediaMaxFrames,
  type StartSegmentTailPhotoHold,
  type StartSegmentTailProject,
  type StartSegmentTailSponsor,
  type MediaAsset,
} from '../../../shared/project'
import { MediaPicker } from './MediaPicker'

export const StartSegmentTailSponsorEditor: React.FC<{
  project: StartSegmentTailProject
  sponsor: StartSegmentTailSponsor
  index: number
  sponsorCount: number
  isPlaceholder?: boolean
  onChange: (sponsor: StartSegmentTailSponsor) => void
  onRemove: () => void
  onMove: (direction: -1 | 1) => void
  onUploadFile: (file: File) => Promise<MediaAsset>
  capturePlayhead?: () => number | null
  seekPlayhead?: (frame: number) => void
}> = ({
  project,
  sponsor,
  index,
  sponsorCount,
  isPlaceholder = false,
  onChange,
  onRemove,
  onMove,
  onUploadFile,
  capturePlayhead,
  seekPlayhead,
}) => {
  const base = getMediaById(project, project.startSegmentTail.baseVideoMediaId)
  const baseMax = getMediaMaxFrames(base, project.fps)
  const voiceMedia = getMediaById(
    project,
    sponsor.audio?.mediaId ?? project.startSegmentTail.voice.mediaId,
  )
  const voiceMax = getMediaMaxFrames(voiceMedia, project.fps)
  const audio = sponsor.audio ?? {
    trim: { startFrame: 0, endFrame: 0 },
    volume: project.startSegmentTail.voice.volume,
  }

  const patch = (value: Partial<StartSegmentTailSponsor>) => {
    onChange({ ...sponsor, ...value })
  }

  const updateHold = (holdId: string, value: Partial<StartSegmentTailPhotoHold>) => {
    patch({
      photoHolds: sponsor.photoHolds.map((hold) =>
        hold.id === holdId ? { ...hold, ...value } : hold,
      ),
    })
  }

  const addHold = () => {
    patch({
      photoHolds: [
        ...sponsor.photoHolds,
        createStartSegmentTailPhotoHold(sponsor.segment, project.fps),
      ],
    })
  }

  return (
    <section className={`card segment-card${isPlaceholder ? ' placeholder' : ''}`}>
      <div className="card-header">
        <div>
          <h3 className="card-title">
            {isPlaceholder
              ? 'New sponsor'
              : `Sponsor ${index + 1}${sponsor.name ? ` · ${sponsor.name}` : ''}`}
          </h3>
          <p className="card-subtitle">
            {isPlaceholder
              ? 'Set Video part end to create this sponsor.'
              : `${((sponsor.segment.endFrame - sponsor.segment.startFrame) / project.fps).toFixed(1)}s · output ${index + 1}.mp4`}
          </p>
        </div>
        {isPlaceholder ? null : (
          <div className="button-row">
            <button
              type="button"
              className="btn small ghost"
              onClick={() => onMove(-1)}
              disabled={index === 0}
              title="Move up"
            >
              ↑
            </button>
            <button
              type="button"
              className="btn small ghost"
              onClick={() => onMove(1)}
              disabled={index === sponsorCount - 1}
              title="Move down"
            >
              ↓
            </button>
            <button type="button" className="btn small danger" onClick={onRemove}>
              Remove
            </button>
          </div>
        )}
      </div>
      <div className="card-body">
        <div className="field-grid">
          <FormField label="Sponsor name" hint="Optional. Used as the video label in publish.">
            <input
              value={sponsor.name}
              placeholder="Asha Sharma"
              onChange={(event) => patch({ name: event.target.value })}
            />
          </FormField>
          <FormField
            label="Video part start"
            hint={baseMax ? `Base: ${(baseMax / project.fps).toFixed(1)}s` : undefined}
          >
            <TimeValueInput
              valueFrame={sponsor.segment.startFrame}
              fps={project.fps}
              maxFrame={baseMax}
              onChange={(startFrame) =>
                patch({ segment: { ...sponsor.segment, startFrame } })
              }
              onCapturePlayhead={capturePlayhead}
              onSeekPlayhead={seekPlayhead}
            />
          </FormField>
          <FormField
            label="Video part end"
            hint={isPlaceholder ? 'Set this to create the sponsor.' : undefined}
          >
            <TimeValueInput
              valueFrame={sponsor.segment.endFrame}
              fps={project.fps}
              maxFrame={baseMax}
              minFrame={isPlaceholder ? 0 : sponsor.segment.startFrame + 1}
              onChange={(endFrame) =>
                patch({ segment: { ...sponsor.segment, endFrame } })
              }
              onCapturePlayhead={capturePlayhead}
              onSeekPlayhead={seekPlayhead}
            />
          </FormField>
        </div>

        {isPlaceholder ? null : (
          <div className="button-row checkbox-row">
            <label className="checkbox">
              <input
                type="checkbox"
                checked={sponsor.draft ?? false}
                onChange={(event) => patch({ draft: event.target.checked })}
              />
              Draft (skip in preview and render)
            </label>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={sponsor.plain ?? false}
                onChange={(event) => patch({ plain: event.target.checked })}
              />
              Plain footage (ignore photo cards)
            </label>
            <label className="checkbox">
              <input
                type="checkbox"
                checked={sponsor.muteBaseAudio ?? false}
                onChange={(event) => patch({ muteBaseAudio: event.target.checked })}
              />
              Mute base video audio
            </label>
          </div>
        )}

        {isPlaceholder ? null : (
          <div className="subsection">
          <div className="section-row">
            <span className="field-label">Photo cards</span>
            <button
              type="button"
              className="btn small ghost"
              onClick={addHold}
              disabled={sponsor.plain}
            >
              + Add photo card
            </button>
          </div>
          {sponsor.plain ? (
            <p className="field-hint">
              Photo cards are ignored while this sponsor is plain. Uncheck plain to show
              them.
            </p>
          ) : sponsor.photoHolds.length === 0 ? (
            <p className="empty small">No cards. The whole video part shows base footage.</p>
          ) : (
            <div className="photo-hold-list">
              {sponsor.photoHolds.map((hold, holdIndex) => (
                <div className="photo-hold" key={hold.id}>
                  <div className="field-grid">
                    <MediaPicker
                      project={project}
                      kind="image"
                      label={`Card ${holdIndex + 1} photo`}
                      value={hold.mediaId}
                      onChange={(mediaId) => updateHold(hold.id, { mediaId })}
                      onUploadFile={onUploadFile}
                      noneLabel="Name only (no photo)"
                      uploadLabel="Upload photo"
                    />
                    <FormField label="Name on card">
                      <input
                        value={hold.cardName}
                        placeholder="Asha Sharma"
                        onChange={(event) =>
                          updateHold(hold.id, { cardName: event.target.value })
                        }
                      />
                    </FormField>
                    <FormField label="Card start">
                      <TimeValueInput
                        valueFrame={hold.startFrame}
                        fps={project.fps}
                        minFrame={sponsor.segment.startFrame}
                        maxFrame={sponsor.segment.endFrame}
                        onChange={(startFrame) => updateHold(hold.id, { startFrame })}
                        onCapturePlayhead={capturePlayhead}
                        onSeekPlayhead={seekPlayhead}
                      />
                    </FormField>
                    <FormField label="Card end">
                      <TimeValueInput
                        valueFrame={hold.endFrame}
                        fps={project.fps}
                        minFrame={hold.startFrame + 1}
                        maxFrame={sponsor.segment.endFrame}
                        onChange={(endFrame) => updateHold(hold.id, { endFrame })}
                        onCapturePlayhead={capturePlayhead}
                        onSeekPlayhead={seekPlayhead}
                      />
                    </FormField>
                  </div>
                  <button
                    type="button"
                    className="btn small danger"
                    onClick={() =>
                      patch({
                        photoHolds: sponsor.photoHolds.filter(
                          (item) => item.id !== hold.id,
                        ),
                      })
                    }
                  >
                    Remove card
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
        )}

        {isPlaceholder ? null : (
          <div className="subsection">
            <CollapsibleField
            label="Voice / narration"
            hint="Leave empty to use the shared voice track."
            defaultCollapsed={true}
          >
            <select
              value={audio.mediaId ?? ''}
              onChange={(event) =>
                patch({
                  audio: {
                    ...audio,
                    mediaId: event.target.value || undefined,
                  },
                })
              }
            >
              <option value="">
                {project.startSegmentTail.voice.mediaId ? 'Use shared voice' : 'None'}
              </option>
              {project.media
                .filter((media) => media.kind === 'audio')
                .map((media) => (
                  <option key={media.id} value={media.id}>
                    {media.fileName}
                  </option>
                ))}
            </select>
            <div className="field-grid">
              <FormField
                label="Voice start"
                hint={voiceMax ? `Audio: ${(voiceMax / project.fps).toFixed(1)}s` : undefined}
              >
                <TimeValueInput
                  valueFrame={audio.trim?.startFrame ?? 0}
                  fps={project.fps}
                  maxFrame={voiceMax}
                  onChange={(startFrame) =>
                    patch({
                      audio: {
                        ...audio,
                        trim: { startFrame, endFrame: audio.trim?.endFrame ?? 0 },
                      },
                    })
                  }
                />
              </FormField>
              <FormField label="Voice end" hint="0 = play to the end of the file.">
                <TimeValueInput
                  valueFrame={audio.trim?.endFrame ?? 0}
                  fps={project.fps}
                  maxFrame={voiceMax}
                  minFrame={0}
                  onChange={(endFrame) =>
                    patch({
                      audio: {
                        ...audio,
                        trim: { startFrame: audio.trim?.startFrame ?? 0, endFrame },
                      },
                    })
                  }
                />
              </FormField>
              <FormField label="Voice volume">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={audio.volume}
                  onChange={(event) =>
                    patch({
                      audio: { ...audio, volume: Number(event.target.value) },
                    })
                  }
                />
              </FormField>
            </div>
          </CollapsibleField>
          </div>
        )}
      </div>
    </section>
  )
}
