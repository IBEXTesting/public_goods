import { PhaseAwareScript, PhaseLayeredStrategy } from "@ibex-tudelft/ibex-core";
import type { AutomatonFactory, AutomatonRegistry, Layer } from "@ibex-tudelft/ibex-core";
import type { SanctionState } from "@game/components/sanction/state/SanctionState";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { CONTRIBUTION } from "../components/contribution/ContributionRuntime";
import { SANCTION } from "../components/sanction/SanctionRuntime";
import { highestBelief, round2 } from "../rules";

type Strategy = "free_rider" | "full_contributor" | "conditional_cooperator" | "sanctioner";
type Snapshot = GameSpecificState & { playerNumber: number };

const readyLayer: Layer<Snapshot> = {
  onPhaseStart(_snapshot, send) {
    send("standard:ready", "ready", {});
  },
};

/** What a player expects the others to contribute on average: what they did last round, and half of their endowments in the first. */
function expected({ playerNumber, properties: { computed, primitive }, results, players }: Snapshot): number {
  const last = results[results.length - 1]?.settled;
  return round2(last
    ? (last.groupTotal - last.players[playerNumber].contribution) / (players.length - 1)
    : highestBelief(primitive, players.length, computed.own![playerNumber].endowment) / 2);
}

const contributionLayer = (strategy: Strategy): Layer<Snapshot> => ({
  onPhaseStart(snapshot, send) {
    const { playerNumber, properties: { computed, primitive } } = snapshot;
    const { endowment } = computed.own![playerNumber];
    const belief = expected(snapshot);
    const wanted = { free_rider: 0, full_contributor: endowment, sanctioner: endowment, conditional_cooperator: Math.min(endowment, belief) }[strategy];
    const contribution = primitive.wholeTokens ? Math.floor(wanted) : wanted;
    send(CONTRIBUTION, "submit-contribution", primitive.elicitBeliefs ? { contribution, belief } : { contribution });
  },
});

/** The sanctioner spends its whole budget on one player: the lowest contributor below itself when points punish, the highest when they reward. */
const sanctionLayer = (strategy: Strategy): Layer<Snapshot> => ({
  onPhaseStart({ playerNumber, properties: { computed, primitive }, phaseSnapshot }, send) {
    const state = phaseSnapshot.find(({ key }) => key.type === SANCTION)?.value?.state as SanctionState;
    const others = state.others[playerNumber].map(({ contribution }) => contribution);
    const { effect, budget } = primitive.sanctions!;
    const chosen = effect < 0 ? Math.min(...others) : Math.max(...others);
    const acts = strategy === "sanctioner" && (effect > 0 || chosen < computed.contributions![playerNumber].contribution);
    send(SANCTION, "submit-sanctions", { points: others.map((_, row) => (acts && row === others.indexOf(chosen) ? budget : 0)) });
  },
});

const member = (strategy: Strategy): AutomatonFactory => (getSnapshot) => {
  const play = (layer: Layer<Snapshot>) => new PhaseLayeredStrategy((raw) => raw as unknown as Snapshot, [layer]);
  return new PhaseAwareScript(getSnapshot, {
    introduction: play(readyLayer),
    contribution: play(contributionLayer(strategy)),
    sanction: play(sanctionLayer(strategy)),
    results: play(readyLayer),
  });
};

export const automatons: AutomatonRegistry = {
  free_rider: member("free_rider"),
  full_contributor: member("full_contributor"),
  conditional_cooperator: member("conditional_cooperator"),
  sanctioner: member("sanctioner"),
};
