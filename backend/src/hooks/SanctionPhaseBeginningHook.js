"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SanctionPhaseBeginningHook = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const SanctionRuntime_1 = require("../components/sanction/SanctionRuntime");
const rules_1 = require("../rules");
/** Gives each player the others' contributions and their own payoff before points. */
class SanctionPhaseBeginningHook extends ibex_core_1.Hook {
    async execute(gameState) {
        const { computed, primitive } = gameState.properties;
        const contributions = computed.contributions;
        const state = this.getState(gameState, SanctionRuntime_1.SANCTION);
        for (const { playerNumber } of gameState.players) {
            const others = (0, rules_1.othersOf)(contributions, playerNumber, primitive.revealIds);
            state.targets[playerNumber] = others;
            state.others[playerNumber] = others.map((other) => ({
                player: primitive.revealIds ? other : null,
                contribution: contributions[other].contribution,
            }));
            state.payoffs[playerNumber] = (0, rules_1.payoffBeforePoints)(primitive, contributions, playerNumber).payoff;
        }
    }
}
exports.SanctionPhaseBeginningHook = SanctionPhaseBeginningHook;
