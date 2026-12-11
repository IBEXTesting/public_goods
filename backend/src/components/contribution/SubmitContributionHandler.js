"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubmitContributionHandler = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const rules_1 = require("../../rules");
/** Takes each player's one decision; the phase ends when every player has decided. */
class SubmitContributionHandler extends ibex_core_1.MessageHandler {
    constructor(runtime, emitter, validate) {
        super("submit-contribution", runtime, emitter, validate);
    }
    handle(message, gameState, playerNumber) {
        const { state } = this.component;
        const { elicitBeliefs } = gameState.properties.primitive;
        const { contribution } = message.payload;
        const belief = elicitBeliefs ? message.payload.belief : undefined;
        const reason = this.refusal(gameState, playerNumber, contribution, belief);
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
    refusal({ properties: { computed, primitive }, players }, playerNumber, contribution, belief) {
        if (this.component.state.contributions[playerNumber])
            return "You have already decided.";
        const { endowment } = computed.own[playerNumber];
        if (contribution < 0 || contribution > endowment)
            return `Contribute between 0 and ${endowment} tokens.`;
        if (primitive.wholeTokens && !Number.isInteger(contribution))
            return "Contribute whole tokens.";
        if (primitive.elicitBeliefs) {
            const highest = (0, rules_1.highestBelief)(primitive, players.length, endowment);
            if (belief === undefined || belief < 0 || belief > highest)
                return `State a belief between 0 and ${highest}.`;
        }
        return null;
    }
}
exports.SubmitContributionHandler = SubmitContributionHandler;
