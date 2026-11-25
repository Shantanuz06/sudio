import { ThemedClosingScene, ThemedOpeningScene, ThemedSponsorScene } from '../scenes'
import type { EventFormat } from '../types'

export const janmashtamiFormat: EventFormat = {
  id: 'janmashtami',
  title: 'Janmashtami',
  OpeningScene: (props) => <ThemedOpeningScene {...props} variant="diya" />,
  SponsorScene: (props) => <ThemedSponsorScene {...props} variant="diya" />,
  ClosingScene: (props) => <ThemedClosingScene {...props} variant="diya" />,
}
