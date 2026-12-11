/** What this player knows about the group and themselves, from the latest snapshot. */
import { computed } from 'vue'
import { gameComputed, gamePlayers, gameProperties, gameResults, playerNumber } from '@ibex-tudelft/ibex-std/client'

interface Member { endowment: number; mpcr: number }
interface Treatment extends Member {
  wholeTokens: boolean
  elicitBeliefs: boolean
  revealIds: boolean
  threshold?: { amount: number; refund: boolean }
  sanctions?: { cost: number; effect: number; budget: number }
  heterogeneous?: Member[]
}
interface PlayerRound {
  endowment: number; contribution: number; poolReturn: number; refund: number
  pointsSent: number; sanctionCost: number; pointsReceived: number; sanctionEffect: number; payoff: number; balance: number
}
interface SettledRound {
  groupTotal: number; provided: boolean; efficiency: number
  players: Record<string, PlayerRound>
  rows: Record<string, { player: number | null; contribution: number; payoff: number }[]>
}

const me = computed(() => String(playerNumber.value))
const mine = <T>(key: string) => computed(() => ((gameComputed.value?.[key] ?? {}) as Record<string, T>)[me.value])

export const own = mine<Member & { balance: number }>('own')
export const contribution = mine<{ contribution: number }>('contributions')
export const totalRounds = computed(() => gameComputed.value?.['totalRounds'] as number | undefined)
export const treatment = computed(() => gameProperties.value?.['primitive'] as Treatment | undefined)
export const groupSize = computed(() => gamePlayers.value.length)

/** The tokens the whole group receives in a round. */
export const groupEndowment = computed(() => {
  const { heterogeneous, endowment } = treatment.value!
  return heterogeneous ? heterogeneous.reduce((sum, member) => sum + member.endowment, 0) : endowment * groupSize.value
})

/** What the points of the sanction phase are called. */
export const pointName = computed(() => ((treatment.value?.sanctions?.effect ?? 0) < 0 ? 'deduction points' : 'bonus points'))

/** The rounds settled so far, with this player's own entries. */
export const settledRounds = computed(() => (gameResults.value as { settled: SettledRound }[]).map(({ settled }) => ({
  ...settled, own: settled.players[me.value], rows: settled.rows[me.value], average: settled.groupTotal / groupSize.value,
})))

export const format = (points: number) => String(Math.round(points * 100) / 100)
export const signed = (points: number) => (points > 0 ? `+${format(points)}` : format(points))
