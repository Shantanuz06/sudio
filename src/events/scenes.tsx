import type React from 'react'
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'
import type { Segment, SegmentProject, Theme } from '../../shared/project'
import type { SceneProps, SceneVariant } from './types'

const hexToRgba = (hex: string, alpha: number): string => {
  const normalized = hex.replace('#', '')
  if (normalized.length !== 6) {
    return `rgba(255, 255, 255, ${alpha})`
  }
  const value = Number.parseInt(normalized, 16)
  const red = (value >> 16) & 255
  const green = (value >> 8) & 255
  const blue = value & 255
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`
}

const Decorations: React.FC<{ variant: SceneVariant; project: SegmentProject }> = ({ variant, project }) => {
  const frame = useCurrentFrame()
  const accent = project.theme.accent
  const secondary = project.theme.secondary

  if (variant === 'minimal') {
    return (
      <AbsoluteFill style={{ opacity: 0.5 }}>
        <div
          style={{
            position: 'absolute',
            left: '-10%',
            top: '-20%',
            width: '55%',
            height: '70%',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${hexToRgba(accent, 0.35)}, transparent 70%)`,
            transform: `translate(${Math.sin(frame / 40) * 24}px, ${Math.cos(frame / 50) * 18}px)`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: '-12%',
            bottom: '-18%',
            width: '60%',
            height: '70%',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${hexToRgba(secondary, 0.3)}, transparent 70%)`,
            transform: `translate(${Math.cos(frame / 45) * 20}px, ${Math.sin(frame / 38) * 16}px)`,
          }}
        />
      </AbsoluteFill>
    )
  }

  return <AbsoluteFill style={{ opacity: 0.5 }} />
}
const Scrim: React.FC<{ theme: Theme }> = ({ theme }) => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(ellipse at center, ${hexToRgba(theme.background, 0.18)} 0%, ${hexToRgba(theme.background, 0.8)} 78%)`,
    }}
  />
)

interface CopyLine {
  kicker: string
  hero: string
  detail: string
  extra: string
}

function getOpeningCopy(project: SegmentProject, segment: Segment): CopyLine {
  if (segment.type !== 'opening') {
    return { kicker: '', hero: '', detail: '', extra: '' }
  }
  const props = project.formatProps
  const hero = props.title ?? ''
  const detail = props.subtitle || segment.subtitle

  const kicker = project.formatId === 'custom' && hero ? 'A special celebration' : segment.title
  return {
    kicker,
    hero: hero || segment.subtitle,
    detail: hero ? detail : props.message || segment.subtitle,
    extra: '',
  }
}

function getClosingCopy(project: SegmentProject, segment: Segment): CopyLine {
  if (segment.type !== 'closing') {
    return { kicker: '', hero: '', detail: '', extra: '' }
  }
  return {
    kicker: 'With gratitude',
    hero: segment.title,
    detail: segment.subtitle,
    extra: project.formatProps.message ?? '',
  }
}

const AnimatedText: React.FC<{
  kicker: string
  hero: string
  detail: string
  extra: string
  theme: Theme
  align?: 'center' | 'left'
  maxWidth?: string
}> = ({ kicker, hero, detail, extra, theme, align = 'center', maxWidth = '84%' }) => {
  const frame = useCurrentFrame()
  const { fps, height } = useVideoConfig()
  const scale = height / 1080
  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 34 })
  const detailOpacity = interpolate(frame, [10, 30], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  })

  return (
    <div
      style={{
        width: maxWidth,
        textAlign: align,
        color: theme.foreground,
        transform: `translateY(${(1 - enter) * 46 * scale}px)`,
        opacity: enter,
      }}
    >
      {kicker ? (
        <div
          style={{
            fontFamily: theme.fontFamily,
            fontSize: 30 * scale,
            letterSpacing: 8 * scale,
            textTransform: 'uppercase',
            color: theme.accent,
            fontWeight: 700,
            marginBottom: 20 * scale,
          }}
        >
          {kicker}
        </div>
      ) : null}
      {hero ? (
        <div
          style={{
            fontFamily: theme.headingFontFamily,
            fontSize: 108 * scale,
            lineHeight: 1.02,
            fontWeight: 700,
            textShadow: `0 ${8 * scale}px ${40 * scale}px rgba(0,0,0,0.45)`,
          }}
        >
          {hero}
        </div>
      ) : null}
      {detail ? (
        <div
          style={{
            marginTop: 26 * scale,
            fontFamily: theme.fontFamily,
            fontSize: 42 * scale,
            lineHeight: 1.3,
            opacity: detailOpacity,
          }}
        >
          {detail}
        </div>
      ) : null}
      {extra ? (
        <div
          style={{
            marginTop: 18 * scale,
            fontFamily: theme.fontFamily,
            fontSize: 28 * scale,
            lineHeight: 1.4,
            color: hexToRgba(theme.foreground, 0.78),
            opacity: detailOpacity,
          }}
        >
          {extra}
        </div>
      ) : null}
    </div>
  )
}

export interface ThemedSceneProps extends SceneProps {
  variant: SceneVariant
}

export const ThemedOpeningScene: React.FC<ThemedSceneProps> = ({
  project,
  segment,
  theme,
  variant,
}) => {
  const copy = getOpeningCopy(project, segment)
  return (
    <AbsoluteFill>
      <Scrim theme={theme} />
      <Decorations variant={variant} project={project} />
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 6%',
        }}
      >
        <AnimatedText
          kicker={copy.kicker}
          hero={copy.hero}
          detail={copy.detail}
          extra={copy.extra}
          theme={theme}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

export const ThemedClosingScene: React.FC<ThemedSceneProps> = ({
  project,
  segment,
  theme,
  variant,
}) => {
  const copy = getClosingCopy(project, segment)
  return (
    <AbsoluteFill>
      <Scrim theme={theme} />
      <Decorations variant={variant} project={project} />
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: '0 6%',
        }}
      >
        <AnimatedText
          kicker={copy.kicker}
          hero={copy.hero}
          detail={copy.detail}
          extra={copy.extra}
          theme={theme}
        />
      </AbsoluteFill>
    </AbsoluteFill>
  )
}

export const ThemedSponsorScene: React.FC<ThemedSceneProps> = ({ segment, theme }) => {
  const frame = useCurrentFrame()
  const { fps, height } = useVideoConfig()
  const scale = height / 1080
  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: 28 })
  const sponsorName = segment.type === 'sponsor' ? segment.sponsorName : segment.label
  const message = segment.type === 'sponsor' ? segment.message : ''
  const tagline = segment.type === 'sponsor' ? segment.tagline : undefined

  return (
    <AbsoluteFill style={{ justifyContent: 'flex-end' }}>
      <AbsoluteFill
        style={{
          background: `linear-gradient(0deg, ${hexToRgba(theme.background, 0.94)} 0%, ${hexToRgba(theme.background, 0.55)} 34%, transparent 64%)`,
        }}
      />
      <div
        style={{
          position: 'relative',
          margin: `0 0 ${64 * scale}px ${72 * scale}px`,
          maxWidth: '78%',
          color: theme.foreground,
          transform: `translateY(${(1 - enter) * 40 * scale}px)`,
          opacity: enter,
        }}
      >
        <div
          style={{
            width: 84 * scale,
            height: 6 * scale,
            borderRadius: 3,
            background: theme.accent,
            marginBottom: 22 * scale,
          }}
        />
        <div
          style={{
            fontFamily: theme.fontFamily,
            fontSize: 24 * scale,
            letterSpacing: 7 * scale,
            textTransform: 'uppercase',
            color: theme.accent,
            fontWeight: 700,
            marginBottom: 14 * scale,
          }}
        >
          Sponsored by
        </div>
        <div
          style={{
            fontFamily: theme.headingFontFamily,
            fontSize: 82 * scale,
            lineHeight: 1.05,
            fontWeight: 700,
            textShadow: `0 ${6 * scale}px ${30 * scale}px rgba(0,0,0,0.5)`,
          }}
        >
          {sponsorName}
        </div>
        {tagline ? (
          <div
            style={{
              marginTop: 10 * scale,
              fontFamily: theme.fontFamily,
              fontSize: 28 * scale,
              color: theme.secondary,
              letterSpacing: 2 * scale,
              textTransform: 'uppercase',
            }}
          >
            {tagline}
          </div>
        ) : null}
        {message ? (
          <div
            style={{
              marginTop: 18 * scale,
              fontFamily: theme.fontFamily,
              fontSize: 30 * scale,
              lineHeight: 1.35,
              color: hexToRgba(theme.foreground, 0.82),
              maxWidth: '76%',
            }}
          >
            {message}
          </div>
        ) : null}
      </div>
      <div
        style={{
          position: 'absolute',
          right: 48 * scale,
          top: 48 * scale,
          width: 120 * scale,
          height: 120 * scale,
          borderRadius: '50%',
          border: `${3 * scale}px solid ${hexToRgba(theme.accent, 0.5)}`,
          opacity: 0.65,
          transform: `scale(${1 + Math.sin(frame / 30) * 0.04})`,
        }}
      />
    </AbsoluteFill>
  )
}
