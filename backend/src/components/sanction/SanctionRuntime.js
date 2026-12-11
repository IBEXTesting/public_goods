"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SanctionRuntime = exports.SANCTION = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
exports.SANCTION = "game:components/sanction";
class SanctionRuntime extends ibex_core_1.ComponentRuntime {
    constructor(componentName) {
        super(exports.SANCTION, componentName);
        this.config = {};
        this.state = { others: {}, targets: {}, payoffs: {}, answers: {}, answered: 0 };
    }
    filterStateForPlayer(playerNumber) {
        const { others, payoffs, answers, answered } = this.state;
        const mine = answers[playerNumber];
        return {
            others: { [playerNumber]: others[playerNumber] },
            targets: {},
            payoffs: { [playerNumber]: payoffs[playerNumber] },
            answers: mine ? { [playerNumber]: mine } : {},
            answered,
        };
    }
}
exports.SanctionRuntime = SanctionRuntime;
