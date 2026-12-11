import { GameGenericExporter } from "@ibex-tudelft/ibex-core";
import type { GameSpecificResultsComponentState } from "@game/components/results/state/GameSpecificResultsComponentState";
import type { SanctionState } from "@game/components/sanction/state/SanctionState";
import type { GameSpecificConfiguration } from "@game/configuration/GameSpecificConfiguration";
import type { SettledRound } from "@game/models/SettledRound";
import { RESULTS } from "./components/results/ResultsRuntime";
import { SANCTION } from "./components/sanction/SanctionRuntime";
import { memberOf } from "./rules";

/** The part of the AnalyticsWriter's game record that is exported. */
export interface ExportedRecord {
  gameId: string | number;
  config: GameSpecificConfiguration;
  rounds: { round: number; phases: { phase: string; components: { type: string; state: unknown }[] }[] }[];
}

type Cell = string | number | boolean | null;
const csv = (header: string[], rows: Cell[][]) => [header, ...rows].map((row) => row.map((cell) => cell ?? "").join(",")).join("\n");

/** The treatments a session combines, or "linear". */
export function treatmentOf({ threshold, sanctions, heterogeneous }: GameSpecificConfiguration["properties"]["primitive"]): string {
  const parts = [
    threshold && "threshold",
    sanctions && (sanctions.effect < 0 ? "punishment" : "reward"),
    heterogeneous && "heterogeneous",
  ].filter(Boolean);
  return parts.join("+") || "linear";
}

export class GameSpecificExporter extends GameGenericExporter<ExportedRecord> {
  protected exportRecord({ gameId, config, rounds }: ExportedRecord): Map<string, string> {
    const { primitive } = config.properties;
    const treatment = treatmentOf(primitive);
    const stateOf = <T>(round: ExportedRecord["rounds"][number], type: string) =>
      round.phases.flatMap(({ components }) => components).find((component) => component.type === type)?.state as T | undefined;
    const settled = rounds.flatMap((round) => {
      const result = stateOf<GameSpecificResultsComponentState>(round, RESULTS)?.settled;
      return result ? [{ round: round.round, ...result }] : [];
    });
    const perPlayer = (cells: (player: number, round: SettledRound & { round: number }) => Cell[]) =>
      settled.flatMap((round) => Object.keys(round.players).map((player) => [gameId, round.round, Number(player), ...cells(Number(player), round)]));
    const strategyOf = (player: number) => {
      const seat = config.players.definitions.find(({ playerNumber }) => playerNumber === player);
      return seat?.automaton ? ["automaton", seat.automaton.strategy] : [seat?.agent ? "agent" : "human", ""];
    };

    const payoffs = perPlayer((player, { players, groupTotal, provided, efficiency }) => {
      const p = players[player];
      return [...strategyOf(player), p.endowment, memberOf(primitive, player).mpcr, p.contribution, groupTotal, provided, p.poolReturn, p.refund,
        p.sanctionCost, p.sanctionEffect, p.payoff, p.balance, efficiency];
    });
    const contributions = perPlayer((player, { players }) => {
      const { contribution, belief, submitted } = players[player];
      return [contribution, belief, submitted];
    });
    const sanctions = rounds.flatMap((round) => {
      const state = stateOf<SanctionState>(round, SANCTION);
      return Object.entries(state?.answers ?? {}).flatMap(([sender, points]) =>
        points.map((p, row): Cell[] => [gameId, round.round, Number(sender), state!.targets[sender][row], p, p * primitive.sanctions!.cost, p * primitive.sanctions!.effect]));
    });

    const files = new Map([
      [`${gameId}.payoffs.csv`, csv(["game", "round", "player", "played_by", "strategy", "endowment", "mpcr", "contribution", "group_total", "provided",
        "pool_return", "refund", "points_cost", "points_effect", "payoff", "balance", "efficiency", "treatment"], payoffs.map((row) => [...row, treatment]))],
      [`${gameId}.contributions.csv`, csv(["game", "round", "player", "contribution", "belief", "submitted"], contributions)],
    ]);
    if (primitive.sanctions) files.set(`${gameId}.points.csv`, csv(["game", "round", "sender", "recipient", "points", "cost", "effect"], sanctions));
    return files;
  }
}
