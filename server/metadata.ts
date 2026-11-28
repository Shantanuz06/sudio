import { ALL_FORMATS, FilePathSource, Input } from 'mediabunny'

export interface ProbedMedia {
  durationInSeconds?: number
  width?: number
  height?: number
  fps?: number
  hasAudio?: boolean
}

export async function probeMedia(filePath: string): Promise<ProbedMedia> {
  const input = new Input({
    formats: ALL_FORMATS,
    source: new FilePathSource(filePath),
  })

  try {
    const durationInSeconds = await input.computeDuration()
    const [videoTrack, audioTrack] = await Promise.all([
      input.getPrimaryVideoTrack(),
      input.getPrimaryAudioTrack(),
    ])
    const hasAudio = Boolean(audioTrack)
    if (!videoTrack) {
      return {
        durationInSeconds: Number.isFinite(durationInSeconds) ? durationInSeconds : undefined,
        hasAudio,
      }
    }

    const [width, height, frameRate] = await Promise.all([
      videoTrack.getDisplayWidth(),
      videoTrack.getDisplayHeight(),
      videoTrack.computeFrameRateMetrics(),
    ])

    const fps =
      frameRate.probedPacketCount >= 2 ? frameRate.bestGuessFrameRate : undefined

    return {
      durationInSeconds: Number.isFinite(durationInSeconds) ? durationInSeconds : undefined,
      width,
      height,
      fps,
      hasAudio,
    }
  } finally {
    input.dispose()
  }
}
