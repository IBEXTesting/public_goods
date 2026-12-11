import { ComponentLoader } from "@ibex-tudelft/ibex-core";
import type { ComponentDependencies } from "@ibex-tudelft/ibex-core";
import type { MessageHandler, ValidateFn } from "@ibex-tudelft/ibex-core";
import type { GameEmitter } from "@ibex-tudelft/ibex-core";
import type { ComponentConfiguration } from "@ibex-tudelft/ibex-core";
import { SanctionRuntime } from "./SanctionRuntime";
import { SubmitSanctionsHandler } from "./SubmitSanctionsHandler";

export class SanctionLoader extends ComponentLoader<ComponentConfiguration, SanctionRuntime> {
  readonly dependencies: string[] = [];

  protected create(_config: ComponentConfiguration, componentName?: string): SanctionRuntime {
    return new SanctionRuntime(componentName);
  }

  getHandlers(_deps: ComponentDependencies, runtime: SanctionRuntime, emitter: GameEmitter, validate: ValidateFn): MessageHandler[] {
    return [new SubmitSanctionsHandler(runtime, emitter, validate)];
  }
}
