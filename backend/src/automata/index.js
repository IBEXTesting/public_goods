"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.automatons = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const ContributionRuntime_1 = require("../components/contribution/ContributionRuntime");
const SanctionRuntime_1 = require("../components/sanction/SanctionRuntime");
const rules_1 = require("../rules");
const readyLayer = {
    onPhaseStart(_snapshot, send) {
        send("standard:ready", "ready", {});
    },
};
/** What a player expects the others to contribute on average: what they did last round, and half of their endowments in the first. */
function expected({ playerNumber, properties: { computed, primitive }, results, players }) {
    const last = results[results.length - 1]?.settled;
    return (0, rules_1.round2)(last
        ? (last.groupTotal - last.players[playerNumber].contribution) / (players.length - 1)
        : (0, rules_1.highestBelief)(primitive, players.length, computed.own[playerNumber].endowment) / 2);
}
const contributionLayer = (strategy) => ({
    onPhaseStart(snapshot, send) {
        const { playerNumber, properties: { computed, primitive } } = snapshot;
        const { endowment } = computed.own[playerNumber];
        const belief = expected(snapshot);
        const wanted = { free_rider: 0, full_contributor: endowment, sanctioner: endowment, conditional_cooperator: Math.min(endowment, belief) }[strategy];
        const contribution = primitive.wholeTokens ? Math.floor(wanted) : wanted;
        send(ContributionRuntime_1.CONTRIBUTION, "submit-contribution", primitive.elicitBeliefs ? { contribution, belief } : { contribution });
    },
});
/** The sanctioner spends its whole budget on one player: the lowest contributor below itself when points punish, the highest when they reward. */
const sanctionLayer = (strategy) => ({
    onPhaseStart({ playerNumber, properties: { computed, primitive }, phaseSnapshot }, send) {
        const state = phaseSnapshot.find(({ key }) => key.type === SanctionRuntime_1.SANCTION)?.value?.state;
        const others = state.others[playerNumber].map(({ contribution }) => contribution);
        const { effect, budget } = primitive.sanctions;
        const chosen = effect < 0 ? Math.min(...others) : Math.max(...others);
        const acts = strategy === "sanctioner" && (effect > 0 || chosen < computed.contributions[playerNumber].contribution);
        send(SanctionRuntime_1.SANCTION, "submit-sanctions", { points: others.map((_, row) => (acts && row === others.indexOf(chosen) ? budget : 0)) });
    },
});
const member = (strategy) => (getSnapshot) => {
    const play = (layer) => new ibex_core_1.PhaseLayeredStrategy((raw) => raw, [layer]);
    return new ibex_core_1.PhaseAwareScript(getSnapshot, {
        introduction: play(readyLayer),
        contribution: play(contributionLayer(strategy)),
        sanction: play(sanctionLayer(strategy)),
        results: play(readyLayer),
    });
};
exports.automatons = {
    free_rider: member("free_rider"),
    full_contributor: member("full_contributor"),
    conditional_cooperator: member("conditional_cooperator"),
    sanctioner: member("sanctioner"),
};
