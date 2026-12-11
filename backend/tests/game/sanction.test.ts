/**
 * public_goods, sanction: replay tests (`npx jest public_goods`).
 *
 * Most play one phase on its own: 1 gave 5, 2 gave 20, 3 gave 0 and 4 gave 5 of 20 tokens; a point costs 1,
 * takes 3 from its recipient, and each player may assign 5.
 */

import * as path from "path";
import { projectBench, replay, replayPhase, readRecord, readBoundaries, boundaryOf, normalize, script, phase, send, componentState, valuesUnder } from "@ibex-tudelft/ibex-core/testing";
import type { PhaseRunResult } from "@ibex-tudelft/ibex-core/testing";
import type { SanctionState } from "@game/components/sanction/state/SanctionState";
import type { GameSpecificConfiguration } from "@game/configuration/GameSpecificConfiguration";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { automatons } from "../../src/automata";

const FIXTURE = path.join(__dirname, "fixtures", "automata");
const SANCTION = "game:components/sanction";
const bench = projectBench();
const record = readRecord(`${FIXTURE}.record.json`);
const config = record.config as unknown as GameSpecificConfiguration;
const boundary = (round: number) => boundaryOf(readBoundaries(`${FIXTURE}.boundaries.json`), "sanction", round);
const PLAYERS = [1, 2, 3, 4];
const GIVEN = [5, 20, 0, 5];

type Primitive = GameSpecificConfiguration["properties"]["primitive"];
const assign = (player: number, ...points: number[]) => send(player, SANCTION, "submit-sanctions", { points });
const assignedIn = (state: unknown) => (state as GameSpecificState).properties.computed.sanctions;
const stateOf = ({ observation }: PhaseRunResult, player: number) => componentState<SanctionState>(observation.atEnd("sanction", player, 1), SANCTION);

/** The phase described above with these decisions (and treatment); also says whether it was still open after them. */
async function play(decisions: ReturnType<typeof send>[], change: Partial<Primitive> = {}): Promise<PhaseRunResult & { openAtEnd: boolean }> {
  const state = structuredClone(boundary(1).before);
  const { computed, primitive } = (state as unknown as GameSpecificState).properties;
  GIVEN.forEach((contribution, i) => { computed.contributions![i + 1].contribution = contribution; });
  Object.assign(primitive, change);

  let openAtEnd = false;
  const scripted = script({ ...config, rounds: 1, properties: { primitive: { ...config.properties.primitive, ...change } } } as never)
    .round(phase("introduction"), phase("contribution"), phase("sanction", ...decisions), phase("results")).build();
  const replayed = await replayPhase(bench, { record: scripted, phase: "sanction", round: 1, state }, {
    atPhaseEnd: (_at, _instance, observation) => { openAtEnd = observation.endedAt("sanction") === undefined; },
  });
  return { ...replayed, openAtEnd };
}
const refusals = ({ observation }: PhaseRunResult) =>
  observation.inPhase("sanction").filter((d) => d.type === "sanctions-refused").map((d) => [d.recipients, d.payload["reason"]]);

// Player 1 is shown 2, 4, 3 (20, 5, 0); 2 is shown 1, 4, 3; 3 is shown 2, 1, 4; 4 is shown 2, 1, 3.
const everyone = [assign(1, 0, 2, 3), assign(2, 0, 0, 5), assign(3, 1, 0, 0), assign(4, 0, 0, 0)];
const ASSIGNED = {
  1: [{ target: 4, points: 2 }, { target: 3, points: 3 }],
  2: [{ target: 3, points: 5 }],
  3: [{ target: 2, points: 1 }],
  4: [],
};

describe("the treatment", () => {
  test("without it, the phase is not played", async () => {
    const { sanctions: _, ...linear } = config.properties.primitive;
    const { observation } = await replay(bench, script({ ...config, rounds: 2, properties: { primitive: linear } } as never)
      .repeat(2, () => [phase("introduction"), phase("contribution"), phase("results")]).build());
    expect(observation.ends.map(({ round, phase }) => [round, phase])).toEqual(
      [1, 2].flatMap((round) => ["introduction", "contribution", "results"].map((name) => [round, name])));
  });

  test("with it, the bots' game plays it in every round", async () => {
    const { observation } = await replay(bench, record);
    expect(observation.ends.filter(({ phase }) => phase === "sanction").map(({ round }) => round)).toEqual([1, 2, 3]);
    for (const round of [1, 2, 3]) expect(assignedIn(observation.stateAfter("sanction", round))).toEqual({ 1: [], 2: [], 3: [], 4: [{ target: 3, points: 5 }] });
  });

  test.each([1, 2, 3])("round %i, on its own: hands on what the full game did", async (round) => {
    const { before, after } = boundary(round);
    const { stateAfter } = await replayPhase(bench, { record, phase: "sanction", round, state: before });
    expect(normalize(stateAfter)).toEqual(normalize(after));
  });
});

describe("how it ends", () => {
  test("when all four have decided, with the points handed on to the right players", async () => {
    const { stateAfter, openAtEnd } = await play(everyone);
    expect(openAtEnd).toBe(false);
    expect(assignedIn(stateAfter)).toEqual(ASSIGNED);
  });

  test("on its timer, a player who has not decided assigns none", async () => {
    const { stateAfter, openAtEnd } = await play(everyone.slice(1));
    expect(openAtEnd).toBe(true);
    expect(assignedIn(stateAfter)).toEqual({ ...ASSIGNED, 1: [] });
  });
});

describe("what is refused, to the sender only, changing nothing", () => {
  test("a second decision", async () => {
    const replayed = await play([assign(1, 0, 0, 1), assign(1, 0, 0, 2)]);
    expect(refusals(replayed)).toEqual([[[1], "You have already decided."]]);
    expect(assignedIn(replayed.stateAfter)![1]).toEqual([{ target: 3, points: 1 }]);
  });

  test.each([[[2, 2, 2], "Assign at most 5 points in total."], [[6, 0, 0], "Assign at most 5 points in total."],
    [[1, 1], "Assign points to each of the other players."], [[1, 1, 1, 1], "Assign points to each of the other players."]])("assigning %j", async (points, reason) => {
    const replayed = await play([assign(1, ...points)]);
    expect(refusals(replayed)).toEqual([[[1], reason]]);
    expect(assignedIn(replayed.stateAfter)![1]).toEqual([]);
  });

  test("the whole budget may be spent", async () => {
    expect(refusals(await play([assign(1, 0, 0, 5)]))).toEqual([]);
  });

  test("a refused player can still decide, and the phase waits for them", async () => {
    const replayed = await play([assign(1, 6, 0, 0), ...everyone]);
    expect(replayed.openAtEnd).toBe(false);
    expect(assignedIn(replayed.stateAfter)).toEqual(ASSIGNED);
  });
});

describe("who sees what", () => {
  test("anonymous: the others' contributions, highest first, with no player numbers", async () => {
    const replayed = await play([]);
    const rows = [[20, 5, 0], [5, 5, 0], [20, 5, 5], [20, 5, 0]];
    for (const player of PLAYERS) {
      expect(stateOf(replayed, player).others).toEqual({ [player]: rows[player - 1].map((contribution) => ({ player: null, contribution })) });
    }
  });

  test("revealed: the others in player order, with their numbers, and points reach those players", async () => {
    const replayed = await play([assign(1, 0, 2, 3)], { revealIds: true });
    expect(stateOf(replayed, 1).others[1]).toEqual([{ player: 2, contribution: 20 }, { player: 3, contribution: 0 }, { player: 4, contribution: 5 }]);
    expect(assignedIn(replayed.stateAfter)![1]).toEqual([{ target: 3, points: 2 }, { target: 4, points: 3 }]);
  });

  test("each player sees their own payoff before points and their own decision, and nobody else's", async () => {
    const replayed = await play(everyone);
    PLAYERS.forEach((player, i) => {
      const { payoffs, answers } = stateOf(replayed, player);
      expect(payoffs).toEqual({ [player]: 20 - GIVEN[i] + 0.4 * 30 });
      expect(Object.keys(answers)).toEqual([String(player)]);
    });
  });

  test("whom points are for never reaches a player", async () => {
    const replayed = await play(everyone);
    for (const player of PLAYERS) {
      const view = replayed.observation.atEnd("sanction", player, 1);
      const later = replayed.instance.buildSnapshotForPlayer(player);
      expect(stateOf(replayed, player).targets).toEqual({});
      for (const snapshot of [view, later]) expect([valuesUnder(snapshot, "target"), assignedIn(snapshot)]).toEqual([[], undefined]);
    }
  });

  test("the decision is confirmed to its sender only; everyone is told only how many have decided", async () => {
    const { observation } = await play(everyone);
    const sent = observation.inPhase("sanction").filter((d) => d.component?.type === SANCTION);
    for (const d of sent.filter((d) => d.type === "sanctions-confirmed")) expect(d.recipients).toHaveLength(1);
    expect(sent.filter((d) => d.recipients.length === 0).map((d) => [d.type, d.payload])).toEqual(
      [1, 2, 3, 4].map((answered) => ["sanctions-progress", { answered }]),
    );
  });
});

describe("the bots", () => {
  async function sends(strategy: string, player: number, change: Partial<Primitive> = {}): Promise<unknown[]> {
    const { observation } = await play([], change);
    const messages: unknown[] = [];
    automatons[strategy](() => observation.atEnd("sanction", player, 1), player).onJoined!((component, type, payload) => messages.push([component, type, payload["points"]]));
    return messages;
  }
  test.each(["free_rider", "full_contributor", "conditional_cooperator"])("%s assigns none", async (strategy) => {
    expect(await sends(strategy, 1)).toEqual([[SANCTION, "submit-sanctions", [0, 0, 0]]]);
  });
  test("sanctioner punishes the lowest contributor below itself", async () => {
    expect(await sends("sanctioner", 1)).toEqual([[SANCTION, "submit-sanctions", [0, 0, 5]]]);
    expect(await sends("sanctioner", 1, { revealIds: true })).toEqual([[SANCTION, "submit-sanctions", [0, 5, 0]]]);
  });
  test("sanctioner punishes nobody when it contributed least itself", async () => {
    expect(await sends("sanctioner", 3)).toEqual([[SANCTION, "submit-sanctions", [0, 0, 0]]]);
  });
  test("sanctioner rewards the highest contributor, when points reward", async () => {
    expect(await sends("sanctioner", 3, { sanctions: { cost: 1, effect: 3, budget: 4 } })).toEqual([[SANCTION, "submit-sanctions", [4, 0, 0]]]);
  });
});
