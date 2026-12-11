import { ComponentRuntime } from "@ibex-tudelft/ibex-core";
import type { ComponentConfiguration } from "@ibex-tudelft/ibex-core";
import type { ContributionState } from "@game/components/contribution/state/ContributionState";

export const CONTRIBUTION = "game:components/contribution";

export class ContributionRuntime extends ComponentRuntime<ComponentConfiguration, ContributionState> {
  readonly config: ComponentConfiguration = {};
  state: ContributionState = { contributions: {}, answered: 0 };

  constructor(componentName?: string) {
    super(CONTRIBUTION, componentName);
  }

  override filterStateForPlayer(playerNumber: number): ContributionState {
    const mine = this.state.contributions[playerNumber];
    return { ...this.state, contributions: mine ? { [playerNumber]: mine } : {} };
  }
}
