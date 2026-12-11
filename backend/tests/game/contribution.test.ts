/** public_goods, introduction and contribution: replay tests (`npx jest public_goods`). Four players, 20 tokens each unless a test changes it. */

import * as path from "path";
import { projectBench, replay, replayPhase, readRecord, readOutcome, outcomeOf, expectSameOutcome, readBoundaries, boundaryOf, normalize, script, phase, send, componentState } from "@ibex-tudelft/ibex-core/testing";
import type { ReplayRunResult } from "@ibex-tudelft/ibex-core/testing";
import type { ContributionState } from "@game/components/contribution/state/ContributionState";
import type { GameSpecificConfiguration } from "@game/configuration/GameSpecificConfiguration";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { automatons } from "../../src/automata";
import { checkConfiguration } from "../../src/checkConfiguration";

const FIXTURE = path.join(__dirname, "fixtures", "automata");
const CONTRIBUTION = "game:components/contribution";
const bench = projectBench();
const record = readRecord(`${FIXTURE}.record.json`);
const config = record.config as unknown as GameSpecificConfiguration;
const { sanctions: _, ...linear } = config.properties.primitive;
const PLAYERS = [1, 2, 3, 4];
const UNEQUAL = [{ endowment: 10, mpcr: 0.3 }, { endowment: 30, mpcr: 0.5 }, { endowment: 10, mpcr: 0.5 }, { endowment: 30, mpcr: 0.3 }];

type Primitive = GameSpecificConfiguration["properties"]["primitive"];
const withPrimitive = (change: Partial<Primitive>, rounds = 1) => ({ ...config, rounds, properties: { primitive: { ...linear, ...change } } }) as GameSpecificConfiguration;
const decide = (player: number, contribution: number, belief?: number) =>
  send(player, CONTRIBUTION, "submit-contribution", { contribution, ...(belief !== undefined && { belief }) });
const ready = (...players: number[]) => players.map((p) => send(p, "standard:ready", "ready"));
const propertiesOf = (view: unknown) => (view as GameSpecificState).properties;

/** One linear round with these decisions (and treatment); also says whether the phase was still open after them. */
async function play(decisions: ReturnType<typeof send>[], change: Partial<Primitive> = {}): Promise<ReplayRunResult & { openAtEnd: boolean }> {
  let openAtEnd = false;
  const scripted = script(withPrimitive(change) as never).round(phase("introduction", ...ready(...PLAYERS)), phase("contribution", ...decisions), phase("results")).build();
  const replayed = await replay(bench, scripted, {
    atPhaseEnd: (at, _instance, observation) => { if (at.phase === "contribution") openAtEnd = observation.endedAt("contribution") === undefined; },
  });
  return { ...replayed, openAtEnd };
}
const refusals = ({ observation }: ReplayRunResult) =>
  observation.inPhase("contribution").filter((d) => d.type === "contribution-refused").map((d) => [d.recipients, d.payload["reason"]]);
const handedOn = ({ observation }: ReplayRunResult) => propertiesOf(observation.stateAfter("contribution")).computed.contributions!;

const everyone = [decide(1, 20), decide(2, 0), decide(3, 7), decide(4, 13)];

test("the replay reaches the expected outcome", async () => {
  // The same play as recorded, whatever the game is called where it sits now (a clone, a fork).
  expectSameOutcome(outcomeOf(await replay(bench, record)), readOutcome(`${FIXTURE}.outcome.json`));
});

describe("introduction", () => {
  test("waits for every player", async () => {
    let open = false;
    const scripted = script(withPrimitive({}) as never).round(phase("introduction", ...ready(1, 2, 3)), phase("contribution"), phase("results")).build();
    await replay(bench, scripted, {
      atPhaseEnd: (at, _instance, observation) => { if (at.phase === "introduction") open = observation.endedAt("introduction") === undefined; },
    });
    expect(open).toBe(true);
  });

  test("each player sees their own position and the number of rounds", async () => {
    const { observation } = await play([], { heterogeneous: UNEQUAL });
    for (const player of PLAYERS) {
      const { own, totalRounds } = propertiesOf(observation.atEnd("introduction", player)).computed;
      expect([own, totalRounds]).toEqual([{ [player]: { ...UNEQUAL[player - 1], balance: 0 } }, 1]);
    }
  });

  test("anonymous: unequal endowments are shown without their players; revealed: in player order", async () => {
    const seen = async (revealIds: boolean) => {
      const { observation } = await play([], { heterogeneous: UNEQUAL, revealIds });
      return PLAYERS.map((player) => propertiesOf(observation.atEnd("introduction", player)).primitive.heterogeneous);
    };
    const sorted = [UNEQUAL[1], UNEQUAL[3], UNEQUAL[2], UNEQUAL[0]];
    expect(await seen(false)).toEqual(PLAYERS.map(() => sorted));
    expect(await seen(true)).toEqual(PLAYERS.map(() => UNEQUAL));
  });
});

describe("the bots' game", () => {
  test("rounds 1 and 2: the conditional cooperator follows the others' average", async () => {
    const { observation } = await replay(bench, record);
    const given = (round: number) => Object.values(propertiesOf(observation.stateAfter("contribution", round)).computed.contributions!).map((c) => c.contribution);
    expect([given(1), given(2)]).toEqual([[20, 10, 0, 20], [20, 13, 0, 20]]);
  });

  test.each(["introduction", "contribution"].flatMap((name) => [1, 2, 3].map((round) => [name, round] as const)))("%s of round %i, on its own: hands on what the full game did", async (name, round) => {
    const { before, after } = boundaryOf(readBoundaries(`${FIXTURE}.boundaries.json`), name, round);
    const { stateAfter } = await replayPhase(bench, { record, phase: name, round, state: before });
    expect(normalize(stateAfter)).toEqual(normalize(after));
  });
});

describe("how it ends", () => {
  test("when all four have decided, with their decisions handed on", async () => {
    const replayed = await play(everyone);
    expect(replayed.openAtEnd).toBe(false);
    expect(handedOn(replayed)).toEqual({
      1: { contribution: 20, belief: null, submitted: true },
      2: { contribution: 0, belief: null, submitted: true },
      3: { contribution: 7, belief: null, submitted: true },
      4: { contribution: 13, belief: null, submitted: true },
    });
  });

  test("on its timer, a player who has not decided contributes nothing", async () => {
    const replayed = await play(everyone.slice(1));
    expect(replayed.openAtEnd).toBe(true);
    expect(handedOn(replayed)[1]).toEqual({ contribution: 0, belief: null, submitted: false });
  });
});

describe("what is refused, to the sender only, changing nothing", () => {
  test("a second decision", async () => {
    const replayed = await play([decide(1, 5), decide(1, 6)]);
    expect(refusals(replayed)).toEqual([[[1], "You have already decided."]]);
    expect(handedOn(replayed)[1].contribution).toBe(5);
  });

  test.each([[-1, "Contribute between 0 and 20 tokens."], [21, "Contribute between 0 and 20 tokens."], [0.5, "Contribute whole tokens."]])("contributing %d", async (contribution, reason) => {
    const replayed = await play([decide(1, contribution)]);
    expect(refusals(replayed)).toEqual([[[1], reason]]);
    expect(handedOn(replayed)[1].submitted).toBe(false);
  });

  test("more than one's own endowment, where endowments differ", async () => {
    const replayed = await play([decide(1, 11), decide(2, 30)], { heterogeneous: UNEQUAL });
    expect(refusals(replayed)).toEqual([[[1], "Contribute between 0 and 10 tokens."]]);
    expect(handedOn(replayed)[2].contribution).toBe(30);
  });

  test.each([undefined, -1, 20.01])("a belief of %p, when it is asked", async (belief) => {
    expect(refusals(await play([decide(1, 5, belief)], { elicitBeliefs: true }))).toEqual([[[1], "State a belief between 0 and 20."]]);
  });

  test("a belief above the others' average endowment, where endowments differ", async () => {
    const replayed = await play([decide(1, 5, 23.34), decide(2, 5, 16.67)], { elicitBeliefs: true, heterogeneous: UNEQUAL });
    expect(refusals(replayed)).toEqual([[[1], "State a belief between 0 and 23.33."]]);
  });

  test("a refused player can still decide, and the phase waits for them", async () => {
    const replayed = await play([decide(1, 21), ...everyone]);
    expect(replayed.openAtEnd).toBe(false);
    expect(handedOn(replayed)[1].contribution).toBe(20);
  });
});

describe("treatments", () => {
  test("parts of tokens may be contributed when tokens need not be whole", async () => {
    const replayed = await play([decide(1, 7.25)], { wholeTokens: false });
    expect([refusals(replayed), handedOn(replayed)[1].contribution]).toEqual([[], 7.25]);
  });

  test("beliefs are kept when asked, and ignored otherwise", async () => {
    const belief = async (elicitBeliefs: boolean) => handedOn(await play([decide(1, 5, 12.5)], { elicitBeliefs }))[1].belief;
    expect([await belief(true), await belief(false)]).toEqual([12.5, null]);
  });
});

describe("who sees what", () => {
  let replayed: ReplayRunResult;
  beforeAll(async () => { replayed = await play(everyone); });

  test("each player sees their own decision and nobody else's, also once it is handed on", () => {
    for (const player of PLAYERS) {
      const during = componentState<ContributionState>(replayed.observation.atEnd("contribution", player), CONTRIBUTION).contributions;
      const later = propertiesOf(replayed.instance.buildSnapshotForPlayer(player)).computed.contributions;
      for (const map of [during, later]) expect(Object.keys(map!)).toEqual([String(player)]);
    }
  });

  test("the decision is confirmed to its sender only; everyone is told only how many have decided", () => {
    const sent = replayed.observation.inPhase("contribution").filter((d) => d.component?.type === CONTRIBUTION);
    for (const d of sent.filter((d) => d.type === "contribution-confirmed")) expect(d.recipients).toHaveLength(1);
    expect(sent.filter((d) => d.recipients.length === 0).map((d) => [d.type, d.payload])).toEqual(
      [1, 2, 3, 4].map((answered) => ["contribution-progress", { answered }]),
    );
  });
});

describe("the bots", () => {
  /** What a bot in this seat sends in this round, when 1 gave 10, 2 gave 5, 3 gave 1 and 4 nothing in the rounds before. */
  async function sends(strategy: string, player: number, change: Partial<Primitive>, round = 1): Promise<unknown> {
    const decisions = [decide(1, 10, 1), decide(2, 5, 1), decide(3, 1, 1)];
    const scripted = script(withPrimitive(change, 2) as never).repeat(2, () => [phase("introduction"), phase("contribution", ...decisions), phase("results")]).build();
    const { observation } = await replay(bench, scripted);
    const messages: unknown[][] = [];
    automatons[strategy](() => observation.atEnd("contribution", player, round), player)
      .onJoined!((component, type, payload) => messages.push([component, type, payload]));
    expect(messages.map(([component, type]) => [component, type])).toEqual([[CONTRIBUTION, "submit-contribution"]]);
    return messages[0][2];
  }

  test.each([["free_rider", 0], ["full_contributor", 20], ["sanctioner", 20], ["conditional_cooperator", 10]])("%s starts with %i", async (strategy, contribution) => {
    expect(await sends(strategy, 1, {})).toEqual({ contribution });
  });
  test("conditional_cooperator then gives the others' last average, rounded down when tokens are whole", async () => {
    expect(await sends("conditional_cooperator", 4, {}, 2)).toEqual({ contribution: 5 });
    expect(await sends("conditional_cooperator", 4, { wholeTokens: false }, 2)).toEqual({ contribution: 5.33 });
  });
  test("conditional_cooperator never gives more than it has", async () => {
    expect(await sends("conditional_cooperator", 1, { heterogeneous: [{ endowment: 4, mpcr: 0.4 }, ...UNEQUAL.slice(1)] })).toEqual({ contribution: 4 });
  });
  test("a belief is stated when asked: half the others' endowments, then their last average", async () => {
    expect(await sends("free_rider", 4, { elicitBeliefs: true })).toEqual({ contribution: 0, belief: 10 });
    expect(await sends("free_rider", 4, { elicitBeliefs: true }, 2)).toEqual({ contribution: 0, belief: 5.33 });
  });
});

describe("checkConfiguration", () => {
  test("accepts the treatments", () => {
    for (const change of [{}, { heterogeneous: UNEQUAL }, { threshold: { amount: 80, refund: true } }]) expect(() => checkConfiguration(withPrimitive(change))).not.toThrow();
  });
  test.each([
    [{ heterogeneous: UNEQUAL.slice(1) }, "heterogeneous has 3 entries for 4 players"],
    [{ endowment: 7.5 }, "wholeTokens needs whole endowments"],
    [{ mpcr: 0.25 }, "must together exceed 1"],
    [{ threshold: { amount: 81, refund: true } }, "threshold.amount is 81, but the group has only 80 tokens"],
  ])("refuses %j", (change, message) => expect(() => checkConfiguration(withPrimitive(change))).toThrow(message));
  test("refuses a game for one", () => {
    expect(() => checkConfiguration({ ...withPrimitive({}), players: { definitions: config.players.definitions.slice(1, 2) } })).toThrow("at least 2 players");
  });
  test("a wrong configuration is refused when the game is created", async () => {
    const scripted = script(withPrimitive({ mpcr: 0.25 }) as never).round(phase("introduction"), phase("contribution"), phase("results")).build();
    await expect(replay(bench, scripted)).rejects.toThrow("must together exceed 1");
  });
});
