import { playerNumber } from '@ibex-tudelft/ibex-std/client'
import type { ComponentHandler } from '@ibex-tudelft/ibex-std/client'

interface Decision { contribution: number; belief?: number | null }

export interface ContributionViewState {
  answered: number
  mine: Decision | null
  refusal: string | null
}

export const contributionHandler: ComponentHandler<ContributionViewState> = {
  initial: () => ({ answered: 0, mine: null, refusal: null }),

  handle(state, type, payload) {
    if (type === 'contribution-confirmed') {
      state.mine = payload as unknown as Decision
      state.refusal = null
    }
    if (type === 'contribution-refused') state.refusal = payload['reason'] as string
    if (type === 'contribution-progress') state.answered = payload['answered'] as number
  },

  fromSnapshot(state, snapshot) {
    state.answered = snapshot['answered'] as number
    state.mine = (snapshot['contributions'] as Record<string, Decision>)[String(playerNumber.value)] ?? null
  },
}
