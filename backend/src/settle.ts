import type { OutcomeRow } from "@game/models/OutcomeRow";
import type { PlayerRound } from "@game/models/PlayerRound";
import type { SettledRound } from "@game/models/SettledRound";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { groupEndowment, payoffBeforePoints, poolOf, round2 } from "./rules";

/** The round's payoffs, and the group as each player sees it. */
export function settle({ computed, primitive }: GameSpecificState["properties"]): SettledRound {
  const { own = {}, contributions = {}, sanctions = {} } = computed;
  const { cost, effect } = primitive.sanctions ?? { cost: 0, effect: 0 };
  const everyone = Object.keys(contributions).map(Number);
  const assigned = Object.values(sanctions).flat();

  const players: Record<string, PlayerRound> = {};
  for (const player of everyone) {
    const { endowment, balance } = own[player];
    const before = payoffBeforePoints(primitive, contributions, player);
    const pointsSent = (sanctions[player] ?? []).reduce((sum, { points }) => sum + points, 0);
    const pointsReceived = assigned.filter(({ target }) => target === player).reduce((sum, { points }) => sum + points, 0);
    const sanctionCost = round2(cost * pointsSent);
    const sanctionEffect = round2(effect * pointsReceived);
    const payoff = round2(before.payoff - sanctionCost + sanctionEffect);
    players[player] = {
      endowment,
      ...contributions[player],
      poolReturn: before.poolReturn,
      refund: before.refund,
      pointsSent,
      sanctionCost,
      pointsReceived,
      sanctionEffect,
      payoff,
      balance: round2(balance + payoff),
    };
  }

  const payoffs = Object.values(players).reduce((sum, { payoff }) => sum + payoff, 0);
  return {
    ...poolOf(primitive, contributions),
    efficiency: Math.round((payoffs / groupEndowment(primitive, everyone.length)) * 10000) / 10000,
    players,
    rows: Object.fromEntries(everyone.map((viewer) => [viewer, rowsFor(viewer, players, primitive.revealIds)])),
  };
}

/** Everyone's contribution and payoff: by number when identities are revealed, else by contribution, the viewer first among equals. */
function rowsFor(viewer: number, players: Record<string, PlayerRound>, revealIds: boolean): OutcomeRow[] {
  const rows = Object.entries(players).map(([player, { contribution, payoff }]) => ({ player: Number(player), contribution, payoff }));
  if (revealIds) return rows;
  return rows
    .sort((a, b) => b.contribution - a.contribution || Number(b.player === viewer) - Number(a.player === viewer) || b.payoff - a.payoff)
    .map((row) => (row.player === viewer ? row : { ...row, player: null }));
}

/** The round as one player may see it. */
export function seenBy(settled: SettledRound, player: number): SettledRound {
  return { ...settled, players: { [player]: settled.players[player] }, rows: { [player]: settled.rows[player] } };
}
