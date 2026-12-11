import { ComponentLoader } from "@ibex-tudelft/ibex-core";
import type { MessageHandler } from "@ibex-tudelft/ibex-core";
import type { ComponentConfiguration } from "@ibex-tudelft/ibex-core";
import { ResultsRuntime } from "./ResultsRuntime";

export class ResultsLoader extends ComponentLoader<ComponentConfiguration, ResultsRuntime> {
  readonly dependencies: string[] = [];

  protected create(_config: ComponentConfiguration, componentName?: string): ResultsRuntime {
    return new ResultsRuntime(componentName);
  }

  getHandlers(): MessageHandler[] {
    return [];
  }
}
