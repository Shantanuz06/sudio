import { ALL_FORMATS, FilePathSource, Input } from 'mediabunny'

export interface ProbedMedia {
  durationInSeconds?: number
  width?: number
  height?: number
  fps?: number
}

export async function probeMedia(filePath: string): Promise<ProbedMedia> {
  const input = new Input({
    formats: ALL_FORMATS,
    source: new FilePathSource(filePath),
  })

  try {
    const durationInSeconds = await input.computeDuration()
    const videoTrack = await input.getPrimaryVideoTrack()
    if (!videoTrack) {
      return {
        durationInSeconds: Number.isFinite(durationInSeconds) ? durationInSeconds : undefined,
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
    }
  } finally {
    input.dispose()
  }
}
