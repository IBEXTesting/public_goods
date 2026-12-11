import type { GameSpecificPrimitiveProperties } from "@game/configuration/GameSpecificPrimitiveProperties";
import type { Contribution } from "@game/models/Contribution";
import type { Member } from "@game/models/Member";

/** Points are kept to two decimals (+ 0 turns -0 into 0). */
export const round2 = (points: number): number => Math.round(points * 100) / 100 + 0;

/** A player's endowment, and their return for each token in the pool. */
export function memberOf({ endowment, mpcr, heterogeneous }: GameSpecificPrimitiveProperties, player: number): Member {
  return heterogeneous?.[player - 1] ?? { endowment, mpcr };
}

/** The tokens the whole group receives in a round. */
export function groupEndowment({ endowment, heterogeneous }: GameSpecificPrimitiveProperties, players: number): number {
  return heterogeneous ? heterogeneous.reduce((sum, member) => sum + member.endowment, 0) : endowment * players;
}

/** The highest average the other players can contribute. */
export function highestBelief(primitive: GameSpecificPrimitiveProperties, players: number, ownEndowment: number): number {
  return round2((groupEndowment(primitive, players) - ownEndowment) / (players - 1));
}

/** The tokens in the pool, and whether the pool pays. */
export function poolOf({ threshold }: GameSpecificPrimitiveProperties, contributions: Record<string, Contribution>): { groupTotal: number; provided: boolean } {
  const groupTotal = round2(Object.values(contributions).reduce((sum, { contribution }) => sum + contribution, 0));
  return { groupTotal, provided: !threshold || groupTotal >= threshold.amount };
}

/** What a player gets in the contribution phase, before any points. */
export function payoffBeforePoints(primitive: GameSpecificPrimitiveProperties, contributions: Record<string, Contribution>, player: number) {
  const { groupTotal, provided } = poolOf(primitive, contributions);
  const { endowment, mpcr } = memberOf(primitive, player);
  const { contribution } = contributions[player];
  const poolReturn = provided ? round2(mpcr * groupTotal) : 0;
  const refund = !provided && primitive.threshold!.refund ? contribution : 0;
  return { poolReturn, refund, payoff: round2(endowment - contribution + refund + poolReturn) };
}

/** The other players in the order a player is shown them: by number when identities are revealed, else by contribution. */
export function othersOf(contributions: Record<string, Contribution>, player: number, revealIds: boolean): number[] {
  const others = Object.keys(contributions).map(Number).filter((other) => other !== player);
  return revealIds ? others : others.sort((a, b) => contributions[b].contribution - contributions[a].contribution);
}
