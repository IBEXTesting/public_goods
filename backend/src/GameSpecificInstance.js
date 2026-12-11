"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameSpecificInstance = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const settle_1 = require("./settle");
const ownEntry = (map, playerNumber) => map && { [playerNumber]: map[playerNumber] };
/** A player's snapshot carries only their own private entries, and nothing that tells who made an anonymous contribution. */
class GameSpecificInstance extends ibex_core_1.GameInstance {
    filterPropertiesForPlayer(properties, playerNumber) {
        const { computed, primitive } = properties;
        const { heterogeneous, revealIds } = primitive;
        return {
            ...properties,
            computed: {
                totalRounds: this.config.rounds,
                own: ownEntry(computed.own, playerNumber),
                contributions: ownEntry(computed.contributions, playerNumber),
            },
            primitive: heterogeneous && !revealIds
                ? { ...primitive, heterogeneous: [...heterogeneous].sort((a, b) => b.endowment - a.endowment || b.mpcr - a.mpcr) }
                : primitive,
        };
    }
    filterResultsForPlayer(results, playerNumber) {
        return results.map((result) => ({ ...result, settled: (0, settle_1.seenBy)(result.settled, playerNumber) }));
    }
}
exports.GameSpecificInstance = GameSpecificInstance;
