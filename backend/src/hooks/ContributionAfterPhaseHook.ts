import { Hook } from "@ibex-tudelft/ibex-core";
import type { ContributionState } from "@game/components/contribution/state/ContributionState";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { CONTRIBUTION } from "../components/contribution/ContributionRuntime";

/** Hands on every player's decision; a player who did not decide contributed nothing. */
export class ContributionAfterPhaseHook extends Hook<GameSpecificState> {
  async execute(gameState: GameSpecificState): Promise<void> {
    const { contributions } = this.getState<ContributionState>(gameState, CONTRIBUTION);
    gameState.properties.computed.contributions = Object.fromEntries(
      gameState.players.map(({ playerNumber }) => [playerNumber, contributions[playerNumber] ?? { contribution: 0, belief: null, submitted: false }]),
    );
  }
}
