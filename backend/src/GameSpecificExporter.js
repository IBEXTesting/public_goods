"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameSpecificExporter = void 0;
exports.treatmentOf = treatmentOf;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const ResultsRuntime_1 = require("./components/results/ResultsRuntime");
const SanctionRuntime_1 = require("./components/sanction/SanctionRuntime");
const rules_1 = require("./rules");
const csv = (header, rows) => [header, ...rows].map((row) => row.map((cell) => cell ?? "").join(",")).join("\n");
/** The treatments a session combines, or "linear". */
function treatmentOf({ threshold, sanctions, heterogeneous }) {
    const parts = [
        threshold && "threshold",
        sanctions && (sanctions.effect < 0 ? "punishment" : "reward"),
        heterogeneous && "heterogeneous",
    ].filter(Boolean);
    return parts.join("+") || "linear";
}
class GameSpecificExporter extends ibex_core_1.GameGenericExporter {
    exportRecord({ gameId, config, rounds }) {
        const { primitive } = config.properties;
        const treatment = treatmentOf(primitive);
        const stateOf = (round, type) => round.phases.flatMap(({ components }) => components).find((component) => component.type === type)?.state;
        const settled = rounds.flatMap((round) => {
            const result = stateOf(round, ResultsRuntime_1.RESULTS)?.settled;
            return result ? [{ round: round.round, ...result }] : [];
        });
        const perPlayer = (cells) => settled.flatMap((round) => Object.keys(round.players).map((player) => [gameId, round.round, Number(player), ...cells(Number(player), round)]));
        const strategyOf = (player) => {
            const seat = config.players.definitions.find(({ playerNumber }) => playerNumber === player);
            return seat?.automaton ? ["automaton", seat.automaton.strategy] : [seat?.agent ? "agent" : "human", ""];
        };
        const payoffs = perPlayer((player, { players, groupTotal, provided, efficiency }) => {
            const p = players[player];
            return [...strategyOf(player), p.endowment, (0, rules_1.memberOf)(primitive, player).mpcr, p.contribution, groupTotal, provided, p.poolReturn, p.refund,
                p.sanctionCost, p.sanctionEffect, p.payoff, p.balance, efficiency];
        });
        const contributions = perPlayer((player, { players }) => {
            const { contribution, belief, submitted } = players[player];
            return [contribution, belief, submitted];
        });
        const sanctions = rounds.flatMap((round) => {
            const state = stateOf(round, SanctionRuntime_1.SANCTION);
            return Object.entries(state?.answers ?? {}).flatMap(([sender, points]) => points.map((p, row) => [gameId, round.round, Number(sender), state.targets[sender][row], p, p * primitive.sanctions.cost, p * primitive.sanctions.effect]));
        });
        const files = new Map([
            [`${gameId}.payoffs.csv`, csv(["game", "round", "player", "played_by", "strategy", "endowment", "mpcr", "contribution", "group_total", "provided",
                    "pool_return", "refund", "points_cost", "points_effect", "payoff", "balance", "efficiency", "treatment"], payoffs.map((row) => [...row, treatment]))],
            [`${gameId}.contributions.csv`, csv(["game", "round", "player", "contribution", "belief", "submitted"], contributions)],
        ]);
        if (primitive.sanctions)
            files.set(`${gameId}.points.csv`, csv(["game", "round", "sender", "recipient", "points", "cost", "effect"], sanctions));
        return files;
    }
}
exports.GameSpecificExporter = GameSpecificExporter;
