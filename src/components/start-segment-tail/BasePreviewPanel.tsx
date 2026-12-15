import { useEffect, useRef } from 'react'
import type React from 'react'
import { Player } from '@remotion/player'
import type { PlayerRef } from '@remotion/player'
import { StartSegmentTailBasePreview } from '../../engine/start-segment-tail/StartSegmentTailBasePreview'
import { TimeDisplay } from '../editor/TimeDisplay'
import { BaseTimeline } from './BaseTimeline'
import {
  getMediaMaxFrames,
  getMediaById,
  getProjectRenderDimensions,
  type StartSegmentTailProject,
} from '../../../shared/project'

export const BasePreviewPanel: React.FC<{
  project: StartSegmentTailProject
  playheadFrame: number
  onFrameUpdate: (frame: number) => void
  playerRef: React.RefObject<PlayerRef | null>
  onSeek: (frame: number) => void
  format: 'hh-mm-ss' | 'mm-ss'
  onFormatChange: (format: 'hh-mm-ss' | 'mm-ss') => void
}> = ({
  project,
  playheadFrame,
  onFrameUpdate,
  playerRef,
  onSeek,
  format,
  onFormatChange,
}) => {
  const base = getMediaById(project, project.startSegmentTail.baseVideoMediaId)
  const baseMax = getMediaMaxFrames(base, project.fps)
  const fallbackFrames = Math.round((base?.durationInSeconds ?? 30) * project.fps)
  const durationInFrames = Math.max(1, baseMax ?? fallbackFrames)
  const baseDimensions = getProjectRenderDimensions(project)

  const latestFrameRef = useRef(playheadFrame)

  useEffect(() => {
    latestFrameRef.current = playheadFrame
  }, [playheadFrame])

  useEffect(() => {
    const player = playerRef.current
    if (!player) {
      return
    }
    player.seekTo(latestFrameRef.current)
    const handler = (event: { detail: { frame: number } }) => {
      onFrameUpdate(event.detail.frame)
    }
    player.addEventListener('frameupdate', handler)
    return () => {
      player.removeEventListener('frameupdate', handler)
    }
  }, [playerRef, onFrameUpdate])

  return (
    <div>
      <div className="player-wrap">
        <Player
          ref={playerRef}
          component={StartSegmentTailBasePreview}
          inputProps={{ project }}
          durationInFrames={durationInFrames}
          compositionWidth={baseDimensions.width}
          compositionHeight={baseDimensions.height}
          fps={project.fps}
          controls
          loop
          acknowledgeRemotionLicense
          style={{ width: '100%', height: '100%' }}
        />
      </div>
      <TimeDisplay frame={playheadFrame} fps={project.fps} format={format} />
      <div className="playhead-toggle">
        <button
          type="button"
          className="btn small ghost"
          onClick={() => onFormatChange(format === 'mm-ss' ? 'hh-mm-ss' : 'mm-ss')}
          title={`Toggle format: ${format === 'mm-ss' ? 'hh:mm:ss' : 'mm:ss'}`}
        >
          {format === 'hh-mm-ss' ? 'hh:mm:ss' : 'mm:ss'}
        </button>
      </div>
      <BaseTimeline
        project={project}
        frame={playheadFrame}
        durationInFrames={durationInFrames}
        onSeek={onSeek}
      />
    </div>
  )
}