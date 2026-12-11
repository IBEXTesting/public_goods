import type { GamePhases } from '@ibex-tudelft/ibex-std/client'
import ContributionPhase from './phases/contribution/ContributionPhase.vue'
import IntroductionPhase from './phases/introduction/IntroductionPhase.vue'
import ResultsPhase from './phases/results/ResultsPhase.vue'
import SanctionPhase from './phases/sanction/SanctionPhase.vue'

export const phases: GamePhases = {
  introduction: IntroductionPhase,
  contribution: ContributionPhase,
  sanction: SanctionPhase,
  results: ResultsPhase,
}
