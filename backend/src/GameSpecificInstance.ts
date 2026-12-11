import { GameInstance } from "@ibex-tudelft/ibex-core";
import type { GameSpecificConfiguration } from "@game/configuration/GameSpecificConfiguration";
import type { GameSpecificState } from "@game/runtime/GameSpecificState";
import { seenBy } from "./settle";

const ownEntry = <T>(map: Record<string, T> | undefined, playerNumber: number) => map && { [playerNumber]: map[playerNumber] };

/** A player's snapshot carries only their own private entries, and nothing that tells who made an anonymous contribution. */
export class GameSpecificInstance extends GameInstance<GameSpecificConfiguration, GameSpecificState> {
  protected override filterPropertiesForPlayer(properties: GameSpecificState["properties"], playerNumber: number): GameSpecificState["properties"] {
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

  protected override filterResultsForPlayer(results: GameSpecificState["results"], playerNumber: number): GameSpecificState["results"] {
    return results.map((result) => ({ ...result, settled: seenBy(result.settled, playerNumber) }));
  }
}
