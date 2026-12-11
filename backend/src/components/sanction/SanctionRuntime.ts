import { ComponentRuntime } from "@ibex-tudelft/ibex-core";
import type { ComponentConfiguration } from "@ibex-tudelft/ibex-core";
import type { SanctionState } from "@game/components/sanction/state/SanctionState";

export const SANCTION = "game:components/sanction";

export class SanctionRuntime extends ComponentRuntime<ComponentConfiguration, SanctionState> {
  readonly config: ComponentConfiguration = {};
  state: SanctionState = { others: {}, targets: {}, payoffs: {}, answers: {}, answered: 0 };

  constructor(componentName?: string) {
    super(SANCTION, componentName);
  }

  override filterStateForPlayer(playerNumber: number): SanctionState {
    const { others, payoffs, answers, answered } = this.state;
    const mine = answers[playerNumber];
    return {
      others: { [playerNumber]: others[playerNumber] },
      targets: {},
      payoffs: { [playerNumber]: payoffs[playerNumber] },
      answers: mine ? { [playerNumber]: mine } : {},
      answered,
    };
  }
}
