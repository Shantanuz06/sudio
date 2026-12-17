import type React from 'react'
import {
  AbsoluteFill,
  Audio,
  Img,
  Loop,
  OffthreadVideo,
  Sequence,
  Series,
  useVideoConfig,
} from 'remotion'
import {
  buildStartSegmentTailTimeline,
  getSelectedStartSegmentTailSponsor,
  getStartSegmentTailMediaInserts,
  resolveStartSegmentTailVoice,
} from '../../../shared/start-segment-tail'
import {
  getMediaById,
  type StartSegmentTailProject,
  type Id,
} from '../../../shared/project'
import { StartSegmentTailMediaReplacement } from './StartSegmentTailMediaReplacement'
import { StartSegmentTailPhotoCard } from './StartSegmentTailPhotoCard'

export const StartSegmentTailVideo: React.FC<{
  project: StartSegmentTailProject
  sponsorId?: Id
}> = ({ project, sponsorId }) => {
  const { fps, durationInFrames, width, height } = useVideoConfig()
  const sponsor = getSelectedStartSegmentTailSponsor(project, sponsorId)
  const base = getMediaById(project, project.startSegmentTail.baseVideoMediaId)
  const logo = getMediaById(project, project.startSegmentTail.logoMediaId)
  const music = getMediaById(project, project.startSegmentTail.backgroundMusic.mediaId)
  const musicFrames = Math.max(
    1,
    Math.round((music?.durationInSeconds ?? durationInFrames / fps) * fps),
  )
  const voice = sponsor ? resolveStartSegmentTailVoice(project, sponsor) : null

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

  const timeline = buildStartSegmentTailTimeline(project, sponsor.id)
  const headTimeline = timeline.find((item) => item.kind === 'head')
  const tailTimeline = timeline.find((item) => item.kind === 'tail')
  const mediaInserts = [
    ...getStartSegmentTailMediaInserts(project, 'head').map((insert) => ({
      ...insert,
      timelineStart: (headTimeline?.startFrame ?? 0) + insert.startFrame,
    })),
    ...getStartSegmentTailMediaInserts(project, 'tail').flatMap((insert) =>
      tailTimeline
        ? [{ ...insert, timelineStart: tailTimeline.startFrame + insert.startFrame }]
        : [],
    ),
  ]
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
              <StartSegmentTailPhotoCard project={project} hold={item.hold} />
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

      {mediaInserts.map((insert) => (
        <Sequence
          key={`${insert.scope}-${insert.id}`}
          from={Math.max(0, insert.timelineStart)}
          durationInFrames={Math.max(1, insert.durationInFrames)}
        >
          <StartSegmentTailMediaReplacement media={insert.media} />
        </Sequence>
      ))}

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
        project.startSegmentTail.backgroundMusic.loop ? (
          <Loop durationInFrames={musicFrames}>
            <Audio
              src={music.url}
              volume={project.startSegmentTail.backgroundMusic.volume}
            />
          </Loop>
        ) : (
          <Audio
            src={music.url}
            volume={project.startSegmentTail.backgroundMusic.volume}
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
