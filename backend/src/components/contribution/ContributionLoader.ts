import { ComponentLoader } from "@ibex-tudelft/ibex-core";
import type { ComponentDependencies } from "@ibex-tudelft/ibex-core";
import type { MessageHandler, ValidateFn } from "@ibex-tudelft/ibex-core";
import type { GameEmitter } from "@ibex-tudelft/ibex-core";
import type { ComponentConfiguration } from "@ibex-tudelft/ibex-core";
import { ContributionRuntime } from "./ContributionRuntime";
import { SubmitContributionHandler } from "./SubmitContributionHandler";

export class ContributionLoader extends ComponentLoader<ComponentConfiguration, ContributionRuntime> {
  readonly dependencies: string[] = [];

  protected create(_config: ComponentConfiguration, componentName?: string): ContributionRuntime {
    return new ContributionRuntime(componentName);
  }

  getHandlers(_deps: ComponentDependencies, runtime: ContributionRuntime, emitter: GameEmitter, validate: ValidateFn): MessageHandler[] {
    return [new SubmitContributionHandler(runtime, emitter, validate)];
  }
}
