"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContributionAfterPhaseHook = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const ContributionRuntime_1 = require("../components/contribution/ContributionRuntime");
/** Hands on every player's decision; a player who did not decide contributed nothing. */
class ContributionAfterPhaseHook extends ibex_core_1.Hook {
    async execute(gameState) {
        const { contributions } = this.getState(gameState, ContributionRuntime_1.CONTRIBUTION);
        gameState.properties.computed.contributions = Object.fromEntries(gameState.players.map(({ playerNumber }) => [playerNumber, contributions[playerNumber] ?? { contribution: 0, belief: null, submitted: false }]));
    }
}
exports.ContributionAfterPhaseHook = ContributionAfterPhaseHook;
