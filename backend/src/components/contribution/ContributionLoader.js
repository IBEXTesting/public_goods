"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContributionLoader = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const ContributionRuntime_1 = require("./ContributionRuntime");
const SubmitContributionHandler_1 = require("./SubmitContributionHandler");
class ContributionLoader extends ibex_core_1.ComponentLoader {
    constructor() {
        super(...arguments);
        this.dependencies = [];
    }
    create(_config, componentName) {
        return new ContributionRuntime_1.ContributionRuntime(componentName);
    }
    getHandlers(_deps, runtime, emitter, validate) {
        return [new SubmitContributionHandler_1.SubmitContributionHandler(runtime, emitter, validate)];
    }
}
exports.ContributionLoader = ContributionLoader;
