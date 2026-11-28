import type React from 'react'
import {
  AbsoluteFill,
  Audio,
  Img,
  Loop,
  OffthreadVideo,
  Series,
  useVideoConfig,
} from 'remotion'
import {
  buildDeepdaanTimeline,
  getSelectedDeepdaanSponsor,
  resolveDeepdaanVoice,
} from '../../../shared/deepdaan'
import {
  getMediaById,
  type DeepdaanProject,
  type Id,
} from '../../../shared/project'
import { DeepdaanPhotoCard } from './DeepdaanPhotoCard'

export const DeepdaanVideo: React.FC<{
  project: DeepdaanProject
  sponsorId?: Id
}> = ({ project, sponsorId }) => {
  const { fps, durationInFrames, width, height } = useVideoConfig()
  const sponsor = getSelectedDeepdaanSponsor(project, sponsorId)
  const base = getMediaById(project, project.deepdaan.baseVideoMediaId)
  const logo = getMediaById(project, project.deepdaan.logoMediaId)
  const music = getMediaById(project, project.deepdaan.backgroundMusic.mediaId)
  const musicFrames = Math.max(
    1,
    Math.round((music?.durationInSeconds ?? durationInFrames / fps) * fps),
  )
  const voice = sponsor ? resolveDeepdaanVoice(project, sponsor) : null

  const calculateLogoPosition = () => {
    const aspectRatio = width / height
    if (aspectRatio < 1) {
      return { top: 20, left: 50, transform: 'translateX(-50%)', width: 80 }
    } else {
      return { top: 36, right: 40, left: 'auto', transform: 'none', width: 120 }
    }
  }

  const logoPosition = calculateLogoPosition()

  if (!sponsor) {
    return (
      <AbsoluteFill
        style={{
          backgroundColor: project.theme.background,
          color: project.theme.foreground,
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: project.theme.fontFamily,
          fontSize: 46,
        }}
      >
        Add a sponsor to preview this video.
      </AbsoluteFill>
    )
  }

  const timeline = buildDeepdaanTimeline(project, sponsor.id)
  const voiceTrim = voice?.trim
  const voiceStart = voiceTrim?.startFrame ?? 0
  const voiceDuration =
    voiceTrim && voiceTrim.endFrame > voiceTrim.startFrame
      ? voiceTrim.endFrame - voiceTrim.startFrame
      : undefined

  return (
    <AbsoluteFill style={{ backgroundColor: project.theme.background }}>
      <Series>
        {timeline.map((item) => (
          <Series.Sequence
            key={item.id}
            durationInFrames={Math.max(1, item.durationInFrames)}
          >
            {item.kind === 'card' && item.hold ? (
              <DeepdaanPhotoCard project={project} hold={item.hold} />
            ) : base ? (
              <OffthreadVideo
                src={base.url}
                trimBefore={item.sourceStartFrame}
                durationInFrames={Math.max(1, item.durationInFrames)}
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : null}

            {!sponsor.muteBaseAudio && base && base.hasAudio !== false ? (
              <Audio
                src={base.url}
                trimBefore={item.sourceStartFrame}
                durationInFrames={Math.max(1, item.durationInFrames)}
                volume={1}
              />
            ) : null}
          </Series.Sequence>
        ))}
      </Series>

      {logo ? (
        <Img
          src={logo.url}
          style={{
            position: 'absolute',
            top: logoPosition.top,
            left: logoPosition.left,
            right: logoPosition.right,
            transform: logoPosition.transform,
            width: logoPosition.width,
            opacity: 0.95,
          }}
        />
      ) : null}

      {music ? (
        project.deepdaan.backgroundMusic.loop ? (
          <Loop durationInFrames={musicFrames}>
            <Audio
              src={music.url}
              volume={project.deepdaan.backgroundMusic.volume}
            />
          </Loop>
        ) : (
          <Audio
            src={music.url}
            volume={project.deepdaan.backgroundMusic.volume}
          />
        )
      ) : null}

      {voice ? (
        <Audio
          src={voice.media.url}
          trimBefore={voiceStart}
          {...(voiceDuration !== undefined
            ? { durationInFrames: voiceDuration }
            : {})}
          volume={voice.volume}
        />
      ) : null}
    </AbsoluteFill>
  )
}
