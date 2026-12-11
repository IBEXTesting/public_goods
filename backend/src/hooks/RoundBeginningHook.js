"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoundBeginningHook = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const rules_1 = require("../rules");
/** Writes what every player starts the round with into computed. */
class RoundBeginningHook extends ibex_core_1.Hook {
    async execute(gameState) {
        const { properties: { computed, primitive }, results, players } = gameState;
        const last = results[results.length - 1]?.settled;
        computed.own = Object.fromEntries(players.map(({ playerNumber }) => [playerNumber, { ...(0, rules_1.memberOf)(primitive, playerNumber), balance: last?.players[playerNumber].balance ?? 0 }]));
    }
}
exports.RoundBeginningHook = RoundBeginningHook;
