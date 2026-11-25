import { ThemedClosingScene, ThemedOpeningScene, ThemedSponsorScene } from '../scenes'
import type { EventFormat } from '../types'

export const anniversaryFormat: EventFormat = {
  id: 'anniversary',
  title: 'Anniversary',
  OpeningScene: (props) => <ThemedOpeningScene {...props} variant="rings" />,
  SponsorScene: (props) => <ThemedSponsorScene {...props} variant="rings" />,
  ClosingScene: (props) => <ThemedClosingScene {...props} variant="rings" />,
}
