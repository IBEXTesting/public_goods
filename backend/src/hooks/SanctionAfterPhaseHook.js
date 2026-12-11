"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SanctionAfterPhaseHook = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const SanctionRuntime_1 = require("../components/sanction/SanctionRuntime");
/** Hands on the points every player assigned, with whom they are for; a player who did not decide assigned none. */
class SanctionAfterPhaseHook extends ibex_core_1.Hook {
    async execute(gameState) {
        const { targets, answers } = this.getState(gameState, SanctionRuntime_1.SANCTION);
        gameState.properties.computed.sanctions = Object.fromEntries(gameState.players.map(({ playerNumber }) => [
            playerNumber,
            (answers[playerNumber] ?? []).map((points, row) => ({ target: targets[playerNumber][row], points })).filter(({ points }) => points > 0),
        ]));
    }
}
exports.SanctionAfterPhaseHook = SanctionAfterPhaseHook;
