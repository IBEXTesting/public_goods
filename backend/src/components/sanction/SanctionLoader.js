"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SanctionLoader = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const SanctionRuntime_1 = require("./SanctionRuntime");
const SubmitSanctionsHandler_1 = require("./SubmitSanctionsHandler");
class SanctionLoader extends ibex_core_1.ComponentLoader {
    constructor() {
        super(...arguments);
        this.dependencies = [];
    }
    create(_config, componentName) {
        return new SanctionRuntime_1.SanctionRuntime(componentName);
    }
    getHandlers(_deps, runtime, emitter, validate) {
        return [new SubmitSanctionsHandler_1.SubmitSanctionsHandler(runtime, emitter, validate)];
    }
}
exports.SanctionLoader = SanctionLoader;
