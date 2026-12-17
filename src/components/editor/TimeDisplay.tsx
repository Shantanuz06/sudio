import type React from 'react'

interface TimeDisplayProps {
  frame: number
  fps: number
}

const padStart = (value: number, length: number): string =>
  Math.max(0, Math.floor(value)).toString().padStart(length, '0')

export const TimeDisplay: React.FC<TimeDisplayProps> = ({ frame, fps }) => {
  const safeFrame = Math.max(0, frame)
  const totalSeconds = Math.floor(safeFrame / fps)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const milliseconds = Math.min(
    999,
    Math.floor(((safeFrame % fps) / fps) * 1000),
  )

  return (
    <div className="time-display">
      <span className="time-text">
        {`${padStart(hours, 2)}:${padStart(minutes, 2)}:${padStart(seconds, 2)}.${milliseconds.toString().padStart(3, '0')}`}
      </span>
    </div>
  )
}
