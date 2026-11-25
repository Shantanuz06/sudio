import { ThemedClosingScene, ThemedOpeningScene, ThemedSponsorScene } from '../scenes'
import type { EventFormat } from '../types'

export const customFormat: EventFormat = {
  id: 'custom',
  title: 'Custom Event',
  OpeningScene: (props) => <ThemedOpeningScene {...props} variant="minimal" />,
  SponsorScene: (props) => <ThemedSponsorScene {...props} variant="minimal" />,
  ClosingScene: (props) => <ThemedClosingScene {...props} variant="minimal" />,
}
