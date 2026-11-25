import { ThemedClosingScene, ThemedOpeningScene, ThemedSponsorScene } from '../scenes'
import type { EventFormat } from '../types'

export const birthdayFormat: EventFormat = {
  id: 'birthday',
  title: 'Birthday',
  OpeningScene: (props) => <ThemedOpeningScene {...props} variant="balloons" />,
  SponsorScene: (props) => <ThemedSponsorScene {...props} variant="balloons" />,
  ClosingScene: (props) => <ThemedClosingScene {...props} variant="balloons" />,
}
