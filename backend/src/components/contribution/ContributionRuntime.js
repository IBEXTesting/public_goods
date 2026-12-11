"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContributionRuntime = exports.CONTRIBUTION = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
exports.CONTRIBUTION = "game:components/contribution";
class ContributionRuntime extends ibex_core_1.ComponentRuntime {
    constructor(componentName) {
        super(exports.CONTRIBUTION, componentName);
        this.config = {};
        this.state = { contributions: {}, answered: 0 };
    }
    filterStateForPlayer(playerNumber) {
        const mine = this.state.contributions[playerNumber];
        return { ...this.state, contributions: mine ? { [playerNumber]: mine } : {} };
    }
}
exports.ContributionRuntime = ContributionRuntime;
