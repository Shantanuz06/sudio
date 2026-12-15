import type React from 'react'
import {
  AbsoluteFill,
  Easing,
  Img,
  Loop,
  OffthreadVideo,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'
import {
  getMediaById,
  type StartSegmentTailPhotoHold,
  type StartSegmentTailProject,
} from '../../../shared/project'

const GOLD = '#ffd76a'
const MAGENTA = '#ff4d8d'
const TEAL = '#2de2c5'
const ORANGE = '#ff8a3d'
const DISPLAY = "'Segoe UI', 'Trebuchet MS', Arial, sans-serif"

export const StartSegmentTailPhotoCard: React.FC<{
  project: StartSegmentTailProject
  hold: StartSegmentTailPhotoHold
}> = ({ project, hold }) => {
  const frame = useCurrentFrame()
  const { width, height, fps } = useVideoConfig()
  const photo = getMediaById(project, hold.mediaId)
  const cardBg = getMediaById(project, project.startSegmentTail.cardBackgroundMediaId)
  const name = hold.cardName.trim() || 'StartSegmentTail'
  const label = project.startSegmentTail.cardLabel.trim() || 'StartSegmentTail'
  const hasPhoto = Boolean(photo)

  const aspectRatio = width / height
  const cardOpacity = interpolate(frame, [0, 10], [0, 1], {
    extrapolateRight: 'clamp',
  })
  const cardScale = interpolate(frame, [0, 18], [0.92, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: 'clamp',
  })
  const nameOpacity = interpolate(frame, [8, 22], [0, 1], {
    extrapolateRight: 'clamp',
  })
  const nameShift = interpolate(frame, [8, 22], [28, 0], {
    easing: Easing.out(Easing.cubic),
    extrapolateRight: 'clamp',
  })

  const frameWidth = Math.min(Math.round(width * 0.42), Math.round(height * 0.75))
  const frameHeight = Math.min(Math.round(height * 0.6), Math.round(width * 0.35))

  const nameFontSize = aspectRatio < 1 ? (name.length > 28 ? 36 : 36) : (name.length > 36 ? 42 : 56)
  const labelFontSize = aspectRatio < 1 ? 18 : 22
  const namePadding = aspectRatio < 1 ? '18px 24px' : '22px 40px'
  const cardBgFrames = Math.max(
    1,
    Math.round((cardBg?.durationInSeconds ?? 5) * fps),
  )

return (
    <AbsoluteFill style={{ overflow: 'hidden', backgroundColor: '#1a0624' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(ellipse at 18% 20%, #ff4d8d88 0%, transparent 42%)' +
            'radial-gradient(ellipse at 88% 16%, #ffd76a77 0%, transparent 40%)' +
            'radial-gradient(ellipse at 70% 86%, #2de2c566 0%, transparent 45%)' +
            'radial-gradient(ellipse at 12% 80%, #ff8a3d66 0%, transparent 40%)' +
            'linear-gradient(135deg, #2a0a38 0%, #4a1230 40%, #1a2048 100%)',
        }}
      />

      {cardBg && cardBg.kind === 'video' ? (
        <Loop durationInFrames={cardBgFrames}>
          <OffthreadVideo
            src={cardBg.url}
            muted
            volume={0}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        </Loop>
      ) : null}

      <AbsoluteFill
        style={{
          background:
            'radial-gradient(ellipse at 50% 50%, transparent 35%, rgba(10, 4, 18, 0.55) 100%)',
        }}
      />

      <AbsoluteFill
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          gap: hasPhoto ? 40 : 0,
          paddingLeft: 56,
          paddingRight: 56,
          opacity: cardOpacity,
        }}
      >
        {photo ? (
          <div
            style={{
              width: frameWidth,
              height: frameHeight,
              borderRadius: 24,
              padding: aspectRatio < 1 ? 6 : 8,
              background: `linear-gradient(160deg, ${GOLD}, ${MAGENTA} 40%, ${TEAL} 75%, ${ORANGE})`,
              boxShadow: `0 0 80px ${MAGENTA}66, 0 24px 60px rgba(0,0,0,0.55)`,
              transform: `scale(${cardScale})`,
              flexShrink: 0,
            }}
          >
            <div
              style={{
                width: '100%',
                height: '100%',
                borderRadius: 20,
                overflow: 'hidden',
                position: 'relative',
                backgroundColor: '#0a0610',
                border: `3px solid ${GOLD}`,
              }}
            >
              <Img
                src={photo.url}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                }}
              />
            </div>
          </div>
        ) : null}

        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: hasPhoto ? 'flex-start' : 'center',
            maxWidth: hasPhoto ? width * 0.35 : width * 0.75,
            opacity: nameOpacity,
            transform: `translateY(${nameShift}px)`,
          }}
        >
          <div
            style={{
              fontFamily: DISPLAY,
              fontSize: labelFontSize,
              fontWeight: 800,
              letterSpacing: 6,
              textTransform: 'uppercase',
              color: GOLD,
              textShadow: `0 0 18px ${MAGENTA}`,
              marginBottom: aspectRatio < 1 ? 12 : 16,
            }}
          >
            {label}
          </div>
          <div
            style={{
              background:
                'linear-gradient(90deg, rgba(12,6,20,0.88), rgba(40,10,36,0.72))',
              border: `2px solid ${GOLD}`,
              borderRadius: 20,
              padding: namePadding,
              boxShadow: `0 0 40px ${TEAL}44`,
            }}
          >
            <div
              style={{
                fontFamily: DISPLAY,
                fontSize: nameFontSize,
                fontWeight: 800,
                color: '#ffffff',
                lineHeight: 1.15,
                textAlign: hasPhoto ? 'left' : 'center',
              }}
            >
              {name}
            </div>
          </div>
          <div
            style={{
              marginTop: aspectRatio < 1 ? 12 : 18,
              width: aspectRatio < 1 ? 100 : 140,
              height: 3,
              borderRadius: 2,
              background: `linear-gradient(90deg, ${GOLD}, ${MAGENTA}, ${TEAL})`,
            }}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
