/**
 * Who sees what, beyond the contributions (`npm test`): noninterference checks
 * on the committed recording (fixtures/automata.*), for the contract's
 * "Each player may see" of the introduction, the sanction and the results
 * phases (docs/dev/phases.md). Each case changes some players' messages and
 * replays the game: the observers named must be shown exactly the same (every
 * message as projected for them, and the snapshot they would get by asking,
 * after every input).
 *
 * - "introduction" and "results": another player's balance is hidden. Players
 *   2 and 3 swap their round-1 contributions (10 and 0): their balances
 *   differ, but rows are anonymous, so players 1 and 4 see the same for the
 *   whole game.
 * - "sanction": a player's points are hidden from everyone else until the
 *   results start.
 * - "results": who sent points is hidden. In round 1 player 4's 5 points on the
 *   lowest contributor are sent by player 1 instead (both contributed 20):
 *   players 2 and 3 see the same for the whole game.
 */
import * as path from "path";
import { checkNoninterference, projectBench, readRecord } from "@ibex-tudelft/ibex-core/testing";
import type { GameRecord } from "@ibex-tudelft/ibex-core/testing";

jest.setTimeout(600_000);
const PROJECT = path.resolve(__dirname, "..", "..", "..");
const record = readRecord(path.join(__dirname, "fixtures", "automata.record.json"));
const bench = () => projectBench({ projectRoot: PROJECT });
const CONTRIBUTE = "game:components/contribution@submit-contribution";
const SANCTION = "game:components/sanction@submit-sanctions";

const eventsOf = (r: GameRecord, round: number, phase: string) => r.rounds.find((x) => x.round === round)!.phases.find((p) => p.phase === phase)!.events;
const payload = <T>(e: { raw: unknown }) => (e.raw as { payload: T }).payload;

test('"introduction" and "results": another player\'s balance is hidden (players 2 and 3 swap their round-1 contributions)', async () => {
  const variant = (r: GameRecord) => {
    const events = eventsOf(r, 1, "contribution").filter((e) => e.eventKey === CONTRIBUTE);
    const two = events.find((e) => e.playerNumber === 2)!, three = events.find((e) => e.playerNumber === 3)!;
    const a = payload<{ contribution: number }>(two).contribution;
    payload<{ contribution: number }>(two).contribution = payload<{ contribution: number }>(three).contribution;
    payload<{ contribution: number }>(three).contribution = a;
    return r;
  };
  const report = await checkNoninterference(bench(), record, { player: 2, variant, observers: [1, 4] });
  expect(report.changed).toBe(true);
  for (const o of [1, 4]) expect(report.compared[o]).toBeGreaterThan(0);
});

test.each(record.rounds.flatMap((r) => [1, 2, 3, 4].map((p) => [r.round, p] as const)))(
  '"sanction", round %i: player %i\'s points are not seen by anyone else before the results',
  async (round, player) => {
    const variant = (r: GameRecord) => {
      for (const e of eventsOf(r, round, "sanction").filter((x) => x.eventKey === SANCTION && x.playerNumber === player)) {
        const p = payload<{ points: number[] }>(e);
        p.points = p.points.map((x, i) => (i === p.points.length - 1 ? (x > 0 ? x - 1 : 1) : x));
      }
      return r;
    };
    const report = await checkNoninterference(bench(), record, { player, variant, until: { round, phase: "results", at: "start" } });
    expect(report.changed).toBe(true);
    for (const o of [1, 2, 3, 4].filter((p) => p !== player)) expect(report.compared[o]).toBeGreaterThan(0);
  },
);

test('"results": who sent points is hidden (round 1: player 1 instead of player 4 sends the 5 points)', async () => {
  const variant = (r: GameRecord) => {
    const events = eventsOf(r, 1, "sanction").filter((e) => e.eventKey === SANCTION);
    const one = events.find((e) => e.playerNumber === 1)!, four = events.find((e) => e.playerNumber === 4)!;
    const moved = payload<{ points: number[] }>(four).points;
    payload<{ points: number[] }>(four).points = payload<{ points: number[] }>(one).points;
    payload<{ points: number[] }>(one).points = moved;
    return r;
  };
  const report = await checkNoninterference(bench(), record, { player: 4, variant, observers: [2, 3] });
  expect(report.changed).toBe(true);
  for (const o of [2, 3]) expect(report.compared[o]).toBeGreaterThan(0);
});
