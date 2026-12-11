// The payoff rule of docs/dev/plan.md, written out again apart from the game's
// code (backend/src). ibex-checks runs it on the recorded test game: each card
// shows the round's inputs, what this rule gives, and what the game settled.
// Keep it a plain reading of the plan: if the plan changes, change this first.
//
// Rule (plan.md, "Rules"):
//   total     = sum of contributions
//   provided  = no threshold, or total >= threshold.amount
//   pool      = mpcr_i x total when provided, else 0
//   refund    = own contribution when not provided and threshold.refund, else 0
//   points    = cost x points sent; effect x points received
//   payoff    = endowment - contribution + refund + pool - cost of points + effect of points  (2 decimals)
//   balance   = last round's balance + payoff
//   efficiency = sum of payoffs / sum of endowments

const round2 = (x) => Math.round(x * 100) / 100;

export default function oracle({ config, rounds }) {
  const p = config.properties?.primitive ?? {};
  const players = (config.players?.definitions ?? []).map((d) => d.playerNumber);
  const seat = (i) => (p.heterogeneous ? p.heterogeneous[players.indexOf(i)] : { endowment: p.endowment, mpcr: p.mpcr });
  const cards = [];
  const balance = Object.fromEntries(players.map((i) => [i, 0]));

  for (const r of rounds) {
    const contributions = r.after("contribution")?.properties?.computed?.contributions ?? {};
    const sanctions = r.after("sanction")?.properties?.computed?.sanctions ?? {};
    const c = (i) => contributions[i]?.contribution ?? 0;
    const total = players.reduce((s, i) => s + c(i), 0);
    const provided = !p.threshold || total >= p.threshold.amount;
    const sent = (i) => (sanctions[i] ?? []).reduce((s, x) => s + x.points, 0);
    const received = (j) => players.reduce((s, i) => s + (sanctions[i] ?? []).filter((x) => x.target === j).reduce((t, x) => t + x.points, 0), 0);

    const expected = { groupTotal: total, provided, players: {} };
    let payoffSum = 0;
    let endowmentSum = 0;
    for (const i of players) {
      const { endowment, mpcr } = seat(i);
      const pool = provided ? round2(mpcr * total) : 0;
      const refund = !provided && p.threshold?.refund ? c(i) : 0;
      const cost = (p.sanctions?.cost ?? 0) * sent(i);
      const effect = (p.sanctions?.effect ?? 0) * received(i);
      const payoff = round2(endowment - c(i) + refund + pool - cost + effect);
      balance[i] = round2(balance[i] + payoff);
      payoffSum += payoff;
      endowmentSum += endowment;
      expected.players[i] = { contribution: c(i), poolReturn: pool, refund, sanctionCost: cost, sanctionEffect: effect, payoff, balance: balance[i] };
    }
    expected.efficiency = round2(payoffSum / endowmentSum);

    const settled = r.results?.settled ?? {};
    const actual = { groupTotal: settled.groupTotal, provided: settled.provided, players: {}, efficiency: round2(settled.efficiency ?? NaN) };
    for (const i of players) {
      const s = settled.players?.[i] ?? {};
      actual.players[i] = { contribution: s.contribution, poolReturn: s.poolReturn, refund: s.refund, sanctionCost: s.sanctionCost, sanctionEffect: s.sanctionEffect, payoff: s.payoff, balance: s.balance };
    }

    cards.push({
      phase: "results",
      round: r.round,
      question: "Does every player's payoff follow the plan's payoff rule?",
      inputs: {
        endowments: Object.fromEntries(players.map((i) => [i, seat(i).endowment])),
        mpcr: Object.fromEntries(players.map((i) => [i, seat(i).mpcr])),
        contributions: Object.fromEntries(players.map((i) => [i, c(i)])),
        "points sent": Object.fromEntries(players.map((i) => [i, sent(i)])),
        "points received": Object.fromEntries(players.map((i) => [i, received(i)])),
        threshold: p.threshold ?? "none",
        sanctions: p.sanctions ?? "none",
      },
      expected,
      actual,
    });
  }
  return cards;
}
