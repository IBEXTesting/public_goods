import type { GameSpecificConfiguration } from "@game/configuration/GameSpecificConfiguration";
import { groupEndowment, memberOf } from "./rules";

/** What the schema cannot say about the parameters. Throws, naming the problem. */
export function checkConfiguration(config: GameSpecificConfiguration): void {
  const { primitive } = config.properties;
  const players = config.players.definitions.length;
  const problem = (text: string) => new Error(`[public_goods] properties.primitive.${text}`);

  if (players < 2) throw new Error("[public_goods] The game needs at least 2 players.");
  if (primitive.heterogeneous && primitive.heterogeneous.length !== players) {
    throw problem(`heterogeneous has ${primitive.heterogeneous.length} entries for ${players} players.`);
  }
  const members = Array.from({ length: players }, (_, i) => memberOf(primitive, i + 1));
  if (primitive.wholeTokens && members.some(({ endowment }) => !Number.isInteger(endowment))) {
    throw problem("wholeTokens needs whole endowments.");
  }
  if (members.reduce((sum, { mpcr }) => sum + mpcr, 0) <= 1) {
    throw problem("mpcr: the group's returns must together exceed 1, or contributing never pays the group.");
  }
  const tokens = groupEndowment(primitive, players);
  if (primitive.threshold && primitive.threshold.amount > tokens) {
    throw problem(`threshold.amount is ${primitive.threshold.amount}, but the group has only ${tokens} tokens.`);
  }
}
