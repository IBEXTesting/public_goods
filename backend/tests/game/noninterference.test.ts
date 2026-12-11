/**
 * Noninterference (ibex 0.16.0, the headless contract's invariant 6): a
 * player's contribution is secret until the contribution phase has closed.
 * In the committed recording, for every round and each player, the
 * contribution is changed and the game replayed: until then, every other
 * player is shown exactly the same (every message as projected for them,
 * ibex's own included, and the snapshot they would get by asking, after
 * every input).
 */
import * as fs from "fs";
import * as path from "path";
import { checkNoninterference, projectBench, readRecord } from "@ibex-tudelft/ibex-core/testing";
import type { GameRecord } from "@ibex-tudelft/ibex-core/testing";

const PROJECT = path.resolve(__dirname, "..", "..", "..");
const FIXTURES = path.join(__dirname, "fixtures");
const RECORDINGS = fs.readdirSync(FIXTURES).filter((f) => f.endsWith(".record.json")).map((f) => f.slice(0, -".record.json".length)).sort();
const PLAYERS = [1, 2, 3, 4];

jest.setTimeout(600_000);

const DECISION = "game:components/contribution@submit-contribution";
/** The player contributes 5 tokens instead of 20 or 0, and 6 instead of anything else. */
const changed = (round: number, player: number) => (record: GameRecord): GameRecord => {
  const phase = record.rounds.find((r) => r.round === round)!.phases.find((p) => p.phase === "contribution")!;
  for (const e of phase.events) {
    if (e.eventKey !== DECISION || e.playerNumber !== player) continue;
    const payload = (e.raw as { payload: { contribution: number } }).payload;
    payload.contribution = payload.contribution === 20 || payload.contribution === 0 ? 5 : 6;
  }
  return record;
};

const CASES = RECORDINGS.flatMap((name) => {
  const record = readRecord(path.join(FIXTURES, `${name}.record.json`));
  return record.rounds.flatMap((r) => PLAYERS.map((player) => [name, r.round, player] as const));
});

test.each(CASES)("NI01 %s, round %i: player %i's contribution is not seen before the phase has closed", async (name, round, player) => {
  const record = readRecord(path.join(FIXTURES, `${name}.record.json`));
  const report = await checkNoninterference(projectBench({ projectRoot: PROJECT }), record,
    { player, variant: changed(round, player), until: { round, phase: "contribution", at: "end" } });
  expect(report.changed).toBe(true);
  for (const other of PLAYERS.filter((p) => p !== player)) expect(report.compared[other]).toBeGreaterThan(0);
});
