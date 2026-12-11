"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.round2 = void 0;
exports.memberOf = memberOf;
exports.groupEndowment = groupEndowment;
exports.highestBelief = highestBelief;
exports.poolOf = poolOf;
exports.payoffBeforePoints = payoffBeforePoints;
exports.othersOf = othersOf;
/** Points are kept to two decimals (+ 0 turns -0 into 0). */
const round2 = (points) => Math.round(points * 100) / 100 + 0;
exports.round2 = round2;
/** A player's endowment, and their return for each token in the pool. */
function memberOf({ endowment, mpcr, heterogeneous }, player) {
    return heterogeneous?.[player - 1] ?? { endowment, mpcr };
}
/** The tokens the whole group receives in a round. */
function groupEndowment({ endowment, heterogeneous }, players) {
    return heterogeneous ? heterogeneous.reduce((sum, member) => sum + member.endowment, 0) : endowment * players;
}
/** The highest average the other players can contribute. */
function highestBelief(primitive, players, ownEndowment) {
    return (0, exports.round2)((groupEndowment(primitive, players) - ownEndowment) / (players - 1));
}
/** The tokens in the pool, and whether the pool pays. */
function poolOf({ threshold }, contributions) {
    const groupTotal = (0, exports.round2)(Object.values(contributions).reduce((sum, { contribution }) => sum + contribution, 0));
    return { groupTotal, provided: !threshold || groupTotal >= threshold.amount };
}
/** What a player gets in the contribution phase, before any points. */
function payoffBeforePoints(primitive, contributions, player) {
    const { groupTotal, provided } = poolOf(primitive, contributions);
    const { endowment, mpcr } = memberOf(primitive, player);
    const { contribution } = contributions[player];
    const poolReturn = provided ? (0, exports.round2)(mpcr * groupTotal) : 0;
    const refund = !provided && primitive.threshold.refund ? contribution : 0;
    return { poolReturn, refund, payoff: (0, exports.round2)(endowment - contribution + refund + poolReturn) };
}
/** The other players in the order a player is shown them: by number when identities are revealed, else by contribution. */
function othersOf(contributions, player, revealIds) {
    const others = Object.keys(contributions).map(Number).filter((other) => other !== player);
    return revealIds ? others : others.sort((a, b) => contributions[b].contribution - contributions[a].contribution);
}
