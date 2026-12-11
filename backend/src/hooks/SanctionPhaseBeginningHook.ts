import { Hook } from "@ibex-tudelft/ibex-core";
import type { SanctionState } from "@game/components/sanction/state/SanctionState";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { SANCTION } from "../components/sanction/SanctionRuntime";
import { othersOf, payoffBeforePoints } from "../rules";

/** Gives each player the others' contributions and their own payoff before points. */
export class SanctionPhaseBeginningHook extends Hook<GameSpecificState> {
  async execute(gameState: GameSpecificState): Promise<void> {
    const { computed, primitive } = gameState.properties;
    const contributions = computed.contributions!;
    const state = this.getState<SanctionState>(gameState, SANCTION);
    for (const { playerNumber } of gameState.players) {
      const others = othersOf(contributions, playerNumber, primitive.revealIds);
      state.targets[playerNumber] = others;
      state.others[playerNumber] = others.map((other) => ({
        player: primitive.revealIds ? other : null,
        contribution: contributions[other].contribution,
      }));
      state.payoffs[playerNumber] = payoffBeforePoints(primitive, contributions, playerNumber).payoff;
    }
  }
}
