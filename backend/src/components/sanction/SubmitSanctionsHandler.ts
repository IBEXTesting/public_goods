import { MessageHandler } from "@ibex-tudelft/ibex-core";
import type { ValidateFn } from "@ibex-tudelft/ibex-core";
import type { GameEmitter } from "@ibex-tudelft/ibex-core";
import type { GameGenericState as GameState } from "@standard/games/common/runtime/GameGenericState";
import type { SubmitSanctionsMessage } from "@game/components/sanction/messages/client/SubmitSanctionsMessage";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import type { SanctionRuntime } from "./SanctionRuntime";

/** Takes each player's one decision; the phase ends when every player has decided. */
export class SubmitSanctionsHandler extends MessageHandler<SubmitSanctionsMessage, SanctionRuntime> {
  constructor(runtime: SanctionRuntime, emitter: GameEmitter, validate: ValidateFn) {
    super("submit-sanctions", runtime, emitter, validate);
  }

  handle(message: SubmitSanctionsMessage, gameState: GameState, playerNumber: number): void {
    const { state } = this.component;
    const { points } = message.payload;

    const reason = this.refusal(gameState as GameSpecificState, playerNumber, points);
    if (reason) {
      this.sendEnvelop([playerNumber], "sanctions-refused", { reason });
      return;
    }

    state.answers[playerNumber] = points;
    state.answered += 1;
    this.sendEnvelop([playerNumber], "sanctions-confirmed", { points });
    this.sendEnvelop([], "sanctions-progress", { answered: state.answered });

    if (state.answered === gameState.players.length) {
      this.emitter.emit("phase-complete", { type: "phase-complete", phase: gameState.currentPhase, round: gameState.currentRound });
    }
  }

  private refusal({ properties: { primitive } }: GameSpecificState, playerNumber: number, points: number[]): string | null {
    const { others, answers } = this.component.state;
    if (answers[playerNumber]) return "You have already decided.";
    if (points.length !== others[playerNumber].length) return "Assign points to each of the other players.";
    const { budget } = primitive.sanctions!;
    return points.reduce((sum, p) => sum + p, 0) > budget ? `Assign at most ${budget} points in total.` : null;
  }
}
