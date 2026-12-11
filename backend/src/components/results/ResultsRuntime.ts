import { ComponentRuntime } from "@ibex-tudelft/ibex-core";
import type { ComponentConfiguration } from "@ibex-tudelft/ibex-core";
import type { GameSpecificResultsComponentState } from "@game/components/results/state/GameSpecificResultsComponentState";
import { seenBy } from "../../settle";

export const RESULTS = "game:components/results";

export class ResultsRuntime extends ComponentRuntime<ComponentConfiguration, GameSpecificResultsComponentState> {
  readonly config: ComponentConfiguration = {};
  state: GameSpecificResultsComponentState = {};

  constructor(componentName?: string) {
    super(RESULTS, componentName);
  }

  override filterStateForPlayer(playerNumber: number): GameSpecificResultsComponentState {
    const { settled } = this.state;
    return settled ? { settled: seenBy(settled, playerNumber) } : {};
  }
}
