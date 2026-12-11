import { Hook } from "@ibex-tudelft/ibex-core";
import type { SanctionState } from "@game/components/sanction/state/SanctionState";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { SANCTION } from "../components/sanction/SanctionRuntime";

/** Hands on the points every player assigned, with whom they are for; a player who did not decide assigned none. */
export class SanctionAfterPhaseHook extends Hook<GameSpecificState> {
  async execute(gameState: GameSpecificState): Promise<void> {
    const { targets, answers } = this.getState<SanctionState>(gameState, SANCTION);
    gameState.properties.computed.sanctions = Object.fromEntries(
      gameState.players.map(({ playerNumber }) => [
        playerNumber,
        (answers[playerNumber] ?? []).map((points, row) => ({ target: targets[playerNumber][row], points })).filter(({ points }) => points > 0),
      ]),
    );
  }
}
