"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubmitSanctionsHandler = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
/** Takes each player's one decision; the phase ends when every player has decided. */
class SubmitSanctionsHandler extends ibex_core_1.MessageHandler {
    constructor(runtime, emitter, validate) {
        super("submit-sanctions", runtime, emitter, validate);
    }
    handle(message, gameState, playerNumber) {
        const { state } = this.component;
        const { points } = message.payload;
        const reason = this.refusal(gameState, playerNumber, points);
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
    refusal({ properties: { primitive } }, playerNumber, points) {
        const { others, answers } = this.component.state;
        if (answers[playerNumber])
            return "You have already decided.";
        if (points.length !== others[playerNumber].length)
            return "Assign points to each of the other players.";
        const { budget } = primitive.sanctions;
        return points.reduce((sum, p) => sum + p, 0) > budget ? `Assign at most ${budget} points in total.` : null;
    }
}
exports.SubmitSanctionsHandler = SubmitSanctionsHandler;
