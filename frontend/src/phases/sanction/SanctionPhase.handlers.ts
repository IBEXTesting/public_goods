import { playerNumber } from '@ibex-tudelft/ibex-std/client'
import type { ComponentHandler } from '@ibex-tudelft/ibex-std/client'

export interface SanctionViewState {
  others: { player: number | null; contribution: number }[]
  payoff: number
  answered: number
  mine: number[] | null
  refusal: string | null
}

export const sanctionHandler: ComponentHandler<SanctionViewState> = {
  initial: () => ({ others: [], payoff: 0, answered: 0, mine: null, refusal: null }),

  handle(state, type, payload) {
    if (type === 'sanctions-confirmed') {
      state.mine = payload['points'] as number[]
      state.refusal = null
    }
    if (type === 'sanctions-refused') state.refusal = payload['reason'] as string
    if (type === 'sanctions-progress') state.answered = payload['answered'] as number
  },

  fromSnapshot(state, snapshot) {
    const me = String(playerNumber.value)
    state.others = (snapshot['others'] as Record<string, SanctionViewState['others']>)[me]
    state.payoff = (snapshot['payoffs'] as Record<string, number>)[me]
    state.answered = snapshot['answered'] as number
    state.mine = (snapshot['answers'] as Record<string, number[]>)[me] ?? null
  },
}
