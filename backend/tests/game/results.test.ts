/** public_goods, results: the settlement (`settle`), what carries over, the data export, and replay tests (`npx jest public_goods`). */

import * as path from "path";
import { projectBench, replay, replayPhase, readRecord, readBoundaries, boundaryOf, normalize, script, phase, send, componentState } from "@ibex-tudelft/ibex-core/testing";
import type { ReplayRunResult } from "@ibex-tudelft/ibex-core/testing";
import type { GameSpecificResultsComponentState } from "@game/components/results/state/GameSpecificResultsComponentState";
import type { GameSpecificConfiguration } from "@game/configuration/GameSpecificConfiguration";
import type { SettledRound } from "@game/models/SettledRound";
import type { GameSpecificComputed } from "@game/runtime/GameSpecificComputed";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { automatons } from "../../src/automata";
import { GameSpecificExporter, treatmentOf } from "../../src/GameSpecificExporter";
import type { ExportedRecord } from "../../src/GameSpecificExporter";
import { settle } from "../../src/settle";

const FIXTURE = path.join(__dirname, "fixtures", "automata");
const RESULTS = "game:components/results";
const bench = projectBench();
const record = readRecord(`${FIXTURE}.record.json`);
const config = record.config as unknown as GameSpecificConfiguration;
const PLAYERS = [1, 2, 3, 4];
const ROUNDS = [1, 2, 3];
const PHASES = ["introduction", "contribution", "sanction", "results"];

type Primitive = GameSpecificConfiguration["properties"]["primitive"];
const { sanctions: _, ...LINEAR } = config.properties.primitive;
const stateOf = (view: unknown) => view as GameSpecificState;

describe("settle", () => {
  /** Four players with these contributions, balances of 100 and these points, under this treatment. */
  function round(given: number[], change: Partial<Primitive> = {}, sanctions?: GameSpecificComputed["sanctions"]): SettledRound {
    const primitive = { ...LINEAR, ...change } as Primitive;
    const keyed = <T>(of: (i: number) => T) => Object.fromEntries(given.map((_, i) => [i + 1, of(i)])) as Record<string, T>;
    return settle({
      computed: {
        own: keyed((i) => ({ ...(primitive.heterogeneous?.[i] ?? { endowment: primitive.endowment, mpcr: primitive.mpcr }), balance: 100 })),
        contributions: keyed((i) => ({ contribution: given[i], belief: null, submitted: true })),
        ...(sanctions && { sanctions }),
      },
      primitive,
    });
  }
  const payoffs = ({ players }: SettledRound) => Object.values(players).map(({ payoff }) => payoff);

  test("linear: everyone keeps what they did not give, and gets the return of the whole pool", () => {
    const settled = round([20, 10, 0, 17]);
    expect([settled.groupTotal, settled.provided]).toEqual([47, true]);
    expect(payoffs(settled)).toEqual([18.8, 28.8, 38.8, 21.8]);
    expect(settled.efficiency).toBe(1.3525);
    expect(settled.players[2]).toEqual({
      endowment: 20, contribution: 10, submitted: true, belief: null, poolReturn: 18.8, refund: 0,
      pointsSent: 0, sanctionCost: 0, pointsReceived: 0, sanctionEffect: 0, payoff: 28.8, balance: 128.8,
    });
  });

  test.each([[[0, 0, 0, 0], [20, 20, 20, 20], 1], [[20, 20, 20, 20], [32, 32, 32, 32], 1.6]])("linear, all giving %j", (given, expected, efficiency) => {
    const settled = round(given);
    expect([payoffs(settled), settled.efficiency]).toEqual([expected, efficiency]);
  });

  test.each([
    [40, true, [20, 10, 0, 10], true, [16, 26, 36, 26]],
    [40, false, [20, 10, 0, 10], true, [16, 26, 36, 26]],
    [41, true, [20, 10, 0, 10], false, [20, 20, 20, 20]],
    [41, false, [20, 10, 0, 10], false, [0, 10, 20, 10]],
  ])("threshold %i (refund %s) with %j given: provided %s", (amount, refund, given, provided, expected) => {
    const settled = round(given, { threshold: { amount, refund } });
    expect([settled.provided, payoffs(settled)]).toEqual([provided, expected]);
    expect(settled.players[1].refund).toBe(provided || !refund ? 0 : 20);
    expect(settled.players[1].poolReturn).toBe(provided ? 16 : 0);
  });

  test("heterogeneous: each player has their own endowment and return", () => {
    const settled = round([10, 0, 5, 5], { heterogeneous: [{ endowment: 30, mpcr: 0.5 }, { endowment: 30, mpcr: 0.2 }, { endowment: 10, mpcr: 0.5 }, { endowment: 20, mpcr: 0.2 }] });
    expect(payoffs(settled)).toEqual([30, 34, 15, 19]);
    expect(settled.efficiency).toBe(1.0889);
  });

  test.each([-3, 3])("points that change the payoff by %i cost the sender and change the recipient's payoff", (effect) => {
    const settled = round([18, 15, 0, 20], { sanctions: { cost: 1, effect, budget: 5 } }, {
      1: [{ target: 3, points: 5 }], 2: [], 3: [], 4: [{ target: 2, points: 2 }],
    });
    expect(payoffs(settled)).toEqual(effect < 0 ? [18.2, 20.2, 26.2, 19.2] : [18.2, 32.2, 56.2, 19.2]);
    expect([settled.players[1], settled.players[3]].map((p) => [p.pointsSent, p.sanctionCost, p.pointsReceived, p.sanctionEffect]))
      .toEqual([[5, 5, 0, 0], [0, 0, 5, 5 * effect]]);
  });

  test("points from several players add up, and the cost follows the cost of a point", () => {
    const { players } = round([0, 20, 20, 20], { sanctions: { cost: 0.5, effect: -3, budget: 5 } }, { 1: [], 2: [{ target: 1, points: 3 }], 3: [{ target: 1, points: 4 }], 4: [{ target: 1, points: 1 }, { target: 2, points: 2 }] });
    expect([players[1].pointsReceived, players[1].sanctionEffect, players[1].payoff]).toEqual([8, -24, 20]);
    expect([players[4].pointsSent, players[4].sanctionCost]).toEqual([3, 1.5]);
  });

  test("payoffs may fall below 0", () => {
    expect(round([20, 0, 0, 0], { sanctions: { cost: 1, effect: -3, budget: 5 } }, { 1: [], 2: [{ target: 1, points: 5 }], 3: [], 4: [] }).players[1].payoff).toBe(-7);
  });

  test("payoffs are kept to two decimals", () => {
    expect(payoffs(round([3.333, 0, 0, 0], { wholeTokens: false, mpcr: 0.33 }))).toEqual([17.77, 21.1, 21.1, 21.1]);
  });

  test("anonymous: highest contribution first, the viewer first among equals, and only their own number", () => {
    const { rows } = round([5, 20, 5, 5]);
    expect(rows[4]).toEqual([
      { player: null, contribution: 20, payoff: 14 },
      { player: 4, contribution: 5, payoff: 29 },
      { player: null, contribution: 5, payoff: 29 },
      { player: null, contribution: 5, payoff: 29 },
    ]);
  });

  test("anonymous: the order among others who gave the same does not follow their numbers", () => {
    const { rows } = round([5, 20, 5, 5], { sanctions: { cost: 1, effect: -3, budget: 5 } }, { 1: [], 2: [{ target: 1, points: 5 }], 3: [], 4: [] });
    expect(rows[4].map(({ payoff }) => payoff)).toEqual([9, 29, 29, 14]);
  });

  test("revealed: in player order, with numbers", () => {
    expect(round([5, 20, 5, 5], { revealIds: true }).rows[4].map(({ player, contribution }) => [player, contribution])).toEqual([[1, 5], [2, 20], [3, 5], [4, 5]]);
  });
});

describe("the bots' game", () => {
  let replayed: ReplayRunResult;
  beforeAll(async () => { replayed = await replay(bench, record); });
  const settled = (round: number) => stateOf(replayed.observation.stateAfter("results", round)).results[round - 1].settled;
  const of = (round: number, key: "payoff" | "balance") => PLAYERS.map((player) => settled(round).players[player][key]);

  test("the free rider is punished every round and the punisher pays for it", () => {
    expect(ROUNDS.map((round) => [settled(round).groupTotal, settled(round).efficiency])).toEqual([[50, 1.125], [53, 1.1475], [53, 1.1475]]);
    expect(ROUNDS.map((round) => of(round, "payoff"))).toEqual([[20, 30, 25, 15], [21.2, 28.2, 26.2, 16.2], [21.2, 28.2, 26.2, 16.2]]);
    expect(of(3, "balance")).toEqual([62.4, 86.4, 77.4, 47.4]);
  });

  test.each([2, 3])("round %i starts from the balances round %i-1 left", (round) => {
    const { own } = stateOf(replayed.observation.stateAfter("introduction", round)).properties.computed;
    expect(PLAYERS.map((player) => own![player].balance)).toEqual(of(round - 1, "balance"));
  });

  test.each(ROUNDS)("round %i, on its own: hands on what the full game did", async (round) => {
    const { before, after } = boundaryOf(readBoundaries(`${FIXTURE}.boundaries.json`), "results", round);
    const { stateAfter } = await replayPhase(bench, { record, phase: "results", round, state: before });
    expect(normalize(stateAfter)).toEqual(normalize(after));
  });

  test("each player sees the group's totals, their own round and their own list, and nobody else's, in every phase", () => {
    for (const round of ROUNDS) {
      for (const name of PHASES) {
        for (const player of PLAYERS) {
          const view = replayed.observation.atEnd(name, player, round);
          const seen = stateOf(view).results.map((result) => result.settled);
          if (name === "results") seen.push(componentState<GameSpecificResultsComponentState>(view, RESULTS).settled!);
          expect(seen).toHaveLength(name === "results" ? round + 1 : round - 1);
          seen.forEach((one, i) => {
            const full = settled(Math.min(i + 1, round));
            expect(one).toEqual({ ...full, players: { [player]: full.players[player] }, rows: { [player]: full.rows[player] } });
            expect(one.rows[player].map((row) => row.player).filter((shown) => shown !== null)).toEqual([player]);
          });
        }
      }
    }
  });
});

describe("how it ends", () => {
  async function openAfter(...players: number[]): Promise<boolean> {
    let open = false;
    const { before } = boundaryOf(readBoundaries(`${FIXTURE}.boundaries.json`), "results", 1);
    const scripted = script({ ...config, rounds: 1 } as never)
      .round(...PHASES.slice(0, 3).map((name) => phase(name)), phase("results", ...players.map((p) => send(p, "standard:ready", "ready")))).build();
    await replayPhase(bench, { record: scripted, phase: "results", round: 1, state: before }, {
      atPhaseEnd: (_at, _instance, observation) => { open = observation.endedAt("results") === undefined; },
    });
    return open;
  }
  test("when all four are ready", async () => expect(await openAfter(1, 2, 3, 4)).toBe(false));
  test("otherwise on its timer", async () => expect(await openAfter(1, 2, 3)).toBe(true));
});

test.each(Object.keys(automatons))("the bot %s is ready at once", async (strategy) => {
  const { observation } = await replay(bench, record);
  const sent: unknown[] = [];
  automatons[strategy](() => observation.atEnd("results", 1, 1), 1).onJoined!((component, type) => sent.push([component, type]));
  expect(sent).toEqual([["standard:ready", "ready"]]);
});

describe("the data export", () => {
  /** The part of the analytics record the exporter reads, from the replayed bots' game: each component's state as its phase left it. */
  async function exported(): Promise<Map<string, string>> {
    const snapshots: Record<string, GameSpecificState["phaseSnapshot"]> = {};
    await replay(bench, record, {
      afterEvent: ({ round, phase }, instance) => { snapshots[`${round} ${phase}`] ??= instance.gameState.phaseSnapshot; },
    });
    const rounds = ROUNDS.map((round) => ({
      round,
      phases: PHASES.map((name) => ({
        phase: name,
        components: snapshots[`${round} ${name}`].map(({ key, value }) => ({ type: key.type, state: value!.state })),
      })),
    }));
    return new GameSpecificExporter().export({ gameId: 7, config, rounds } as ExportedRecord);
  }
  const lines = (files: Map<string, string>, name: string) => files.get(name)!.split("\n");

  test("payoffs: one row per player and round", async () => {
    const rows = lines(await exported(), "7.payoffs.csv");
    expect(rows).toHaveLength(13);
    expect(rows[0]).toBe("game,round,player,played_by,strategy,endowment,mpcr,contribution,group_total,provided,pool_return,refund,points_cost,points_effect,payoff,balance,efficiency,treatment");
    expect(rows[3]).toBe("7,1,3,automaton,free_rider,20,0.4,0,50,true,20,0,0,-15,25,25,1.125,punishment");
    expect(rows[8]).toBe("7,2,4,automaton,sanctioner,20,0.4,20,53,true,21.2,0,5,0,16.2,31.2,1.1475,punishment");
  });

  test("contributions: one row per decision", async () => {
    const rows = lines(await exported(), "7.contributions.csv");
    expect(rows).toHaveLength(13);
    expect(rows.slice(0, 3)).toEqual(["game,round,player,contribution,belief,submitted", "7,1,1,20,,true", "7,1,2,10,,true"]);
  });

  test("points: one row per sender and recipient, with the recipient's number", async () => {
    const rows = lines(await exported(), "7.points.csv");
    expect(rows).toHaveLength(1 + 3 * 4 * 3);
    expect(rows[0]).toBe("game,round,sender,recipient,points,cost,effect");
    expect(rows.filter((row) => row.split(",")[4] !== "0").slice(1)).toEqual(ROUNDS.map((round) => `7,${round},4,3,5,5,-15`));
  });

  test("without the treatment there is no points table", () => {
    const files = new GameSpecificExporter().export({ gameId: 7, config: { ...config, properties: { primitive: LINEAR } }, rounds: [] });
    expect([...files.keys()]).toEqual(["7.payoffs.csv", "7.contributions.csv"]);
  });

  test.each([
    [{}, "linear"],
    [{ threshold: { amount: 1, refund: true } }, "threshold"],
    [{ sanctions: { cost: 1, effect: 3, budget: 1 } }, "reward"],
    [{ heterogeneous: [], sanctions: { cost: 1, effect: -3, budget: 1 } }, "punishment+heterogeneous"],
  ])("the treatment of %j is named %s", (change, name) => expect(treatmentOf({ ...LINEAR, ...change })).toBe(name));
});
