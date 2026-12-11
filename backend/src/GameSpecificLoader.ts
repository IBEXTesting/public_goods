import { GameGenericLoader, exactPlayerCount } from "@ibex-tudelft/ibex-core";
import { PhaseTimeoutLoader, ReadyLoader } from "@ibex-tudelft/ibex-std";
import type { GameSpecificConfiguration } from "@game/configuration/GameSpecificConfiguration";
import { automatons } from "./automata";
import { checkConfiguration } from "./checkConfiguration";
import { ContributionLoader } from "./components/contribution/ContributionLoader";
import { CONTRIBUTION } from "./components/contribution/ContributionRuntime";
import { ResultsLoader } from "./components/results/ResultsLoader";
import { RESULTS } from "./components/results/ResultsRuntime";
import { SanctionLoader } from "./components/sanction/SanctionLoader";
import { SANCTION } from "./components/sanction/SanctionRuntime";
import { ContributionAfterPhaseHook } from "./hooks/ContributionAfterPhaseHook";
import { ResultsPhaseBeginningHook } from "./hooks/ResultsPhaseBeginningHook";
import { RoundBeginningHook } from "./hooks/RoundBeginningHook";
import { SanctionAfterPhaseHook } from "./hooks/SanctionAfterPhaseHook";
import { SanctionPhaseBeginningHook } from "./hooks/SanctionPhaseBeginningHook";
import { GameSpecificInstance } from "./GameSpecificInstance";

type Base = GameGenericLoader<GameSpecificConfiguration>;

export class GameSpecificLoader extends GameGenericLoader<GameSpecificConfiguration> {
  constructor(config: GameSpecificConfiguration) {
    super({
      components: {
        "standard:ready": new ReadyLoader(exactPlayerCount(config)),
        "standard:phase_timeout": new PhaseTimeoutLoader(),
        [CONTRIBUTION]: new ContributionLoader(),
        [SANCTION]: new SanctionLoader(),
        [RESULTS]: new ResultsLoader(),
      },
      hooks: {
        roundBeginning: [new RoundBeginningHook()],
        phases: {
          contribution: { afterPhase: [new ContributionAfterPhaseHook()] },
          sanction: { phaseBeginning: [new SanctionPhaseBeginningHook()], afterPhase: [new SanctionAfterPhaseHook()] },
          results: { phaseBeginning: [new ResultsPhaseBeginningHook()] },
        },
      },
      automatons: automatons,
    });
  }

  /** The sanction phase is played only in the punishment or reward treatment. */
  override buildGamePlan(...[config, definition]: Parameters<Base["buildGamePlan"]>): ReturnType<Base["buildGamePlan"]> {
    const plan = super.buildGamePlan(config, definition);
    return config.properties.primitive.sanctions ? plan : { ...plan, phases: plan.phases.filter(({ phase }) => phase !== "sanction") };
  }

  override createInstance(...[id, type, config, definition, services]: Parameters<Base["createInstance"]>): GameSpecificInstance {
    checkConfiguration(config);
    return new GameSpecificInstance(id, type, config, definition, this.buildGamePlan(config, definition), services, this.hooks);
  }
}
