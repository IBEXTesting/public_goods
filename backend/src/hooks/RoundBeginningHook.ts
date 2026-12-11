import { Hook } from "@ibex-tudelft/ibex-core";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { memberOf } from "../rules";

/** Writes what every player starts the round with into computed. */
export class RoundBeginningHook extends Hook<GameSpecificState> {
  async execute(gameState: GameSpecificState): Promise<void> {
    const { properties: { computed, primitive }, results, players } = gameState;
    const last = results[results.length - 1]?.settled;
    computed.own = Object.fromEntries(
      players.map(({ playerNumber }) => [playerNumber, { ...memberOf(primitive, playerNumber), balance: last?.players[playerNumber].balance ?? 0 }]),
    );
  }
}
