import type React from 'react'

interface TimeDisplayProps {
  frame: number
  fps: number
  format: 'hh-mm-ss' | 'mm-ss'
}

const padStart = (str: string | number, length: number, pad: string): string => {
  const strValue = typeof str === 'number' ? str.toString() : str
  const padLength = length - strValue.length
  if (padLength <= 0) return strValue
  return pad.repeat(Math.max(0, Math.ceil(padLength / pad.length))) + strValue
}

export const TimeDisplay: React.FC<TimeDisplayProps> = ({ frame, fps, format }) => {
  const totalSeconds = frame / fps
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = Math.floor(totalSeconds % 60)
  const fractionSeconds = (frame % fps) / fps

  const formatMMSS = () => {
    const formattedMinutes = padStart(minutes.toString(), 2, '0')
    const formattedSeconds = padStart(seconds.toString(), 2, '0')
    return `${formattedMinutes}:${formattedSeconds}`
  }

  const formatHHMMSS = () => {
    const formattedHours = Math.floor(minutes / 60)
    const minutesRemaining = minutes % 60
    const formattedMinutes = padStart(minutesRemaining.toString(), 2, '0')
    const formattedSeconds = padStart(seconds.toString(), 2, '0')
    const formattedFraction = padStart(Math.floor(fractionSeconds * 100).toString(), 2, '0')
    return `${formattedHours}:${formattedMinutes}:${formattedSeconds}.${formattedFraction}`
  }

  return (
    <div className="time-display">
      <span className="time-text">
        {format === 'hh-mm-ss' ? formatHHMMSS() : formatMMSS()}
      </span>
    </div>
  )
}