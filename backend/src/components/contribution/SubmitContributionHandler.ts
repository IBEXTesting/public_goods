import { MessageHandler } from "@ibex-tudelft/ibex-core";
import type { ValidateFn } from "@ibex-tudelft/ibex-core";
import type { GameEmitter } from "@ibex-tudelft/ibex-core";
import type { GameGenericState as GameState } from "@standard/games/common/runtime/GameGenericState";
import type { SubmitContributionMessage } from "@game/components/contribution/messages/client/SubmitContributionMessage";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { highestBelief } from "../../rules";
import type { ContributionRuntime } from "./ContributionRuntime";

/** Takes each player's one decision; the phase ends when every player has decided. */
export class SubmitContributionHandler extends MessageHandler<SubmitContributionMessage, ContributionRuntime> {
  constructor(runtime: ContributionRuntime, emitter: GameEmitter, validate: ValidateFn) {
    super("submit-contribution", runtime, emitter, validate);
  }

  handle(message: SubmitContributionMessage, gameState: GameState, playerNumber: number): void {
    const { state } = this.component;
    const { elicitBeliefs } = (gameState as GameSpecificState).properties.primitive;
    const { contribution } = message.payload;
    const belief = elicitBeliefs ? message.payload.belief : undefined;

    const reason = this.refusal(gameState as GameSpecificState, playerNumber, contribution, belief);
    if (reason) {
      this.sendEnvelop([playerNumber], "contribution-refused", { reason });
      return;
    }

    state.contributions[playerNumber] = { contribution, belief: belief ?? null, submitted: true };
    state.answered += 1;
    this.sendEnvelop([playerNumber], "contribution-confirmed", belief === undefined ? { contribution } : { contribution, belief });
    this.sendEnvelop([], "contribution-progress", { answered: state.answered });

    if (state.answered === gameState.players.length) {
      this.emitter.emit("phase-complete", { type: "phase-complete", phase: gameState.currentPhase, round: gameState.currentRound });
    }
  }

  private refusal({ properties: { computed, primitive }, players }: GameSpecificState, playerNumber: number, contribution: number, belief?: number): string | null {
    if (this.component.state.contributions[playerNumber]) return "You have already decided.";
    const { endowment } = computed.own![playerNumber];
    if (contribution < 0 || contribution > endowment) return `Contribute between 0 and ${endowment} tokens.`;
    if (primitive.wholeTokens && !Number.isInteger(contribution)) return "Contribute whole tokens.";
    if (primitive.elicitBeliefs) {
      const highest = highestBelief(primitive, players.length, endowment);
      if (belief === undefined || belief < 0 || belief > highest) return `State a belief between 0 and ${highest}.`;
    }
    return null;
  }
}
