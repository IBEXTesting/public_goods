"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.checkConfiguration = checkConfiguration;
const rules_1 = require("./rules");
/** What the schema cannot say about the parameters. Throws, naming the problem. */
function checkConfiguration(config) {
    const { primitive } = config.properties;
    const players = config.players.definitions.length;
    const problem = (text) => new Error(`[public_goods] properties.primitive.${text}`);
    if (players < 2)
        throw new Error("[public_goods] The game needs at least 2 players.");
    if (primitive.heterogeneous && primitive.heterogeneous.length !== players) {
        throw problem(`heterogeneous has ${primitive.heterogeneous.length} entries for ${players} players.`);
    }
    const members = Array.from({ length: players }, (_, i) => (0, rules_1.memberOf)(primitive, i + 1));
    if (primitive.wholeTokens && members.some(({ endowment }) => !Number.isInteger(endowment))) {
        throw problem("wholeTokens needs whole endowments.");
    }
    if (members.reduce((sum, { mpcr }) => sum + mpcr, 0) <= 1) {
        throw problem("mpcr: the group's returns must together exceed 1, or contributing never pays the group.");
    }
    const tokens = (0, rules_1.groupEndowment)(primitive, players);
    if (primitive.threshold && primitive.threshold.amount > tokens) {
        throw problem(`threshold.amount is ${primitive.threshold.amount}, but the group has only ${tokens} tokens.`);
    }
}
