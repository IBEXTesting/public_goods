import { Hook } from "@ibex-tudelft/ibex-core";
import type { GameSpecificResultsComponentState } from "@game/components/results/state/GameSpecificResultsComponentState";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { RESULTS } from "../components/results/ResultsRuntime";
import { settle } from "../settle";

/** Settles the round, for the phase's screens and for the rounds to come. */
export class ResultsPhaseBeginningHook extends Hook<GameSpecificState> {
  async execute(gameState: GameSpecificState): Promise<void> {
    const settled = settle(gameState.properties);
    this.getState<GameSpecificResultsComponentState>(gameState, RESULTS).settled = settled;
    gameState.results.push({ round: gameState.currentRound, timestamp: gameState.gametime ?? 0, settled });
  }
}
