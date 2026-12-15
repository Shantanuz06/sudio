import { useState } from 'react'
import type React from 'react'
import { formatTimeInput, parseTimeInput } from '../../../shared/start-segment-tail'

export const TimeValueInput: React.FC<{
  valueFrame: number
  fps: number
  onChange: (frame: number) => void
  maxFrame?: number
  minFrame?: number
  onCapturePlayhead?: () => number | null
  onSeekPlayhead?: (frame: number) => void
}> = ({
  valueFrame,
  fps,
  onChange,
  maxFrame,
  minFrame = 0,
  onCapturePlayhead,
  onSeekPlayhead,
}) => {
  const [text, setText] = useState(() => formatTimeInput(valueFrame, fps))
  const [lastValue, setLastValue] = useState(valueFrame)

  if (lastValue !== valueFrame) {
    setLastValue(valueFrame)
    setText(formatTimeInput(valueFrame, fps))
  }

  const applyFrame = (frame: number) => {
    const clamped = Math.max(minFrame, frame)
    const next = maxFrame !== undefined ? Math.min(maxFrame, clamped) : clamped
    onChange(next)
    setText(formatTimeInput(next, fps))
  }

  const commit = () => {
    const seconds = parseTimeInput(text)
    if (seconds === null) {
      setText(formatTimeInput(valueFrame, fps))
      return
    }
    applyFrame(Math.round(seconds * fps))
  }

  const hasPlayheadControls = typeof onCapturePlayhead === 'function'

  return (
    <div className="time-input-row">
      <input
        type="text"
        value={text}
        placeholder="0 or 1:05"
        onChange={(event) => setText(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.currentTarget.blur()
          }
        }}
      />
      {hasPlayheadControls ? (
        <div className="time-input-actions">
          <button
            type="button"
            className="btn small ghost time-btn"
            onClick={() => applyFrame(onCapturePlayhead?.() ?? valueFrame)}
            title="Use current playhead position"
            aria-label="Use current playhead position"
          >
            ◎
          </button>
          <button
            type="button"
            className="btn small ghost time-btn"
            onClick={() => {
              const seconds = parseTimeInput(text)
              const targetFrame = seconds === null ? valueFrame : Math.round(seconds * fps)
              onSeekPlayhead?.(targetFrame)
            }}
            title="Jump playhead to this time"
            aria-label="Jump playhead to this time"
          >
            ↦
          </button>
        </div>
      ) : null}
    </div>
  )
}
