"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResultsPhaseBeginningHook = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const ResultsRuntime_1 = require("../components/results/ResultsRuntime");
const settle_1 = require("../settle");
/** Settles the round, for the phase's screens and for the rounds to come. */
class ResultsPhaseBeginningHook extends ibex_core_1.Hook {
    async execute(gameState) {
        const settled = (0, settle_1.settle)(gameState.properties);
        this.getState(gameState, ResultsRuntime_1.RESULTS).settled = settled;
        gameState.results.push({ round: gameState.currentRound, timestamp: gameState.gametime ?? 0, settled });
    }
}
exports.ResultsPhaseBeginningHook = ResultsPhaseBeginningHook;
