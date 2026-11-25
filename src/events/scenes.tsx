import type React from 'react'
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'
import type { Project, Segment } from '../../shared/project'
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

const noise = (index: number, salt: number): number => {
  const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453
  return value - Math.floor(value)
}

const Decorations: React.FC<{ variant: SceneVariant; project: Project }> = ({ variant, project }) => {
  const frame = useCurrentFrame()
  const { width, height } = useVideoConfig()
  const scale = height / 1080
  const accent = project.theme.accent
  const secondary = project.theme.secondary

  if (variant === 'rings') {
    return (
      <AbsoluteFill style={{ opacity: 0.34 }}>
        {[0, 1].map((index) => {
          const size = (520 + index * 160) * scale
          const rotation = frame * (index === 0 ? 0.12 : -0.08) + index * 45
          return (
            <div
              key={index}
              style={{
                position: 'absolute',
                left: width / 2 - size / 2 + (index === 0 ? -110 : 110) * scale,
                top: height / 2 - size / 2,
                width: size,
                height: size,
                border: `${6 * scale}px solid ${index === 0 ? accent : secondary}`,
                borderRadius: '50%',
                transform: `rotate(${rotation}deg)`,
                boxShadow: `0 0 ${70 * scale}px ${hexToRgba(index === 0 ? accent : secondary, 0.35)}`,
              }}
            />
          )
        })}
      </AbsoluteFill>
    )
  }

  if (variant === 'diya') {
    const flicker = 1 + Math.sin(frame / 5) * 0.08
    return (
      <AbsoluteFill>
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: `${16 + Math.sin(frame / 32) * 2}%`,
            width: 220 * scale,
            height: 220 * scale,
            marginLeft: -110 * scale,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${hexToRgba(accent, 0.5)} 0%, transparent 68%)`,
            transform: `scale(${flicker})`,
          }}
        />
        <div
          style={{
            position: 'absolute',
            right: '9%',
            bottom: '12%',
            width: 120 * scale,
            height: 72 * scale,
            borderRadius: '0 0 60px 60px',
            background: `linear-gradient(180deg, ${secondary}, ${hexToRgba(secondary, 0.35)})`,
            boxShadow: `0 0 ${60 * scale}px ${hexToRgba(secondary, 0.45)}`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: '78%',
              width: 28 * scale,
              height: 56 * scale,
              marginLeft: -14 * scale,
              borderRadius: '50% 50% 45% 45%',
              background: `radial-gradient(circle at 50% 80%, #fff3b0, ${accent})`,
              transform: `scaleY(${flicker})`,
            }}
          />
        </div>
      </AbsoluteFill>
    )
  }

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

  const balloonColors = [accent, secondary, '#ffffff']
  return (
    <AbsoluteFill>
      {Array.from({ length: 9 }, (_, index) => {
        const size = (44 + noise(index, 3) * 42) * scale
        const left = 5 + noise(index, 1) * 88
        const top = 6 + noise(index, 2) * 46
        const delay = index * 3
        const rise = interpolate(frame, [delay, delay + 36], [1, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
        const float = Math.sin((frame + index * 22) / 24) * 9 * scale
        return (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size * 1.18,
              borderRadius: '50% 50% 48% 48% / 58% 58% 42% 42%',
              background: `radial-gradient(circle at 32% 25%, rgba(255,255,255,0.85), ${balloonColors[index % balloonColors.length]} 55%)`,
              opacity: 0.9 - rise * 0.35,
              transform: `translateY(${float + rise * 90 * scale}px)`,
              boxShadow: `0 18px 50px ${hexToRgba(balloonColors[index % balloonColors.length], 0.35)}`,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: '50%',
                top: '100%',
                width: 1,
                height: 34 * scale,
                background: 'rgba(255,255,255,0.35)',
              }}
            />
          </div>
        )
      })}
      {Array.from({ length: 26 }, (_, index) => {
        const speed = 0.8 + noise(index, 7) * 1.5
        const travel = height + 220
        const y = ((frame * speed * 3 + noise(index, 4) * travel) % travel) - 110
        return (
          <div
            key={`confetti-${index}`}
            style={{
              position: 'absolute',
              left: `${2 + noise(index, 5) * 96}%`,
              top: y,
              width: (4 + noise(index, 8) * 6) * scale,
              height: (8 + noise(index, 9) * 12) * scale,
              borderRadius: 2,
              background: index % 3 === 0 ? secondary : accent,
              transform: `rotate(${frame * (1 + noise(index, 10) * 2) + index * 30}deg)`,
              opacity: 0.75,
            }}
          />
        )
      })}
    </AbsoluteFill>
  )
}

const Scrim: React.FC<{ theme: Project['theme'] }> = ({ theme }) => (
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

function getOpeningCopy(project: Project, segment: Segment): CopyLine {
  if (segment.type !== 'opening') {
    return { kicker: '', hero: '', detail: '', extra: '' }
  }
  const props = project.formatProps
  let hero: string
  let detail: string

  if (project.formatId === 'birthday') {
    hero = props.celebrantName ?? ''
    const parts = [props.age ? `Turning ${props.age}` : '', segment.subtitle]
    detail = parts.filter(Boolean).join('  •  ')
  } else if (project.formatId === 'anniversary') {
    hero = props.coupleNames ?? ''
    const parts = [props.years ? `${props.years} years of togetherness` : '', segment.subtitle]
    detail = parts.filter(Boolean).join('  •  ')
  } else if (project.formatId === 'janmashtami') {
    hero = props.greeting ?? ''
    const parts = [props.templeName ?? '', segment.subtitle]
    detail = parts.filter(Boolean).join('  •  ')
  } else {
    hero = props.title ?? ''
    detail = props.subtitle || segment.subtitle
  }

  const kicker = project.formatId === 'custom' && hero ? 'A special celebration' : segment.title
  return {
    kicker,
    hero: hero || segment.subtitle,
    detail: hero ? detail : props.message || segment.subtitle,
    extra: '',
  }
}

function getClosingCopy(project: Project, segment: Segment): CopyLine {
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
  theme: Project['theme']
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
