"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.GameSpecificLoader = void 0;
const ibex_core_1 = require("@ibex-tudelft/ibex-core");
const ibex_std_1 = require("@ibex-tudelft/ibex-std");
const automata_1 = require("./automata");
const checkConfiguration_1 = require("./checkConfiguration");
const ContributionLoader_1 = require("./components/contribution/ContributionLoader");
const ContributionRuntime_1 = require("./components/contribution/ContributionRuntime");
const ResultsLoader_1 = require("./components/results/ResultsLoader");
const ResultsRuntime_1 = require("./components/results/ResultsRuntime");
const SanctionLoader_1 = require("./components/sanction/SanctionLoader");
const SanctionRuntime_1 = require("./components/sanction/SanctionRuntime");
const ContributionAfterPhaseHook_1 = require("./hooks/ContributionAfterPhaseHook");
const ResultsPhaseBeginningHook_1 = require("./hooks/ResultsPhaseBeginningHook");
const RoundBeginningHook_1 = require("./hooks/RoundBeginningHook");
const SanctionAfterPhaseHook_1 = require("./hooks/SanctionAfterPhaseHook");
const SanctionPhaseBeginningHook_1 = require("./hooks/SanctionPhaseBeginningHook");
const GameSpecificInstance_1 = require("./GameSpecificInstance");
class GameSpecificLoader extends ibex_core_1.GameGenericLoader {
    constructor(config) {
        super({
            components: {
                "standard:ready": new ibex_std_1.ReadyLoader((0, ibex_core_1.exactPlayerCount)(config)),
                "standard:phase_timeout": new ibex_std_1.PhaseTimeoutLoader(),
                [ContributionRuntime_1.CONTRIBUTION]: new ContributionLoader_1.ContributionLoader(),
                [SanctionRuntime_1.SANCTION]: new SanctionLoader_1.SanctionLoader(),
                [ResultsRuntime_1.RESULTS]: new ResultsLoader_1.ResultsLoader(),
            },
            hooks: {
                roundBeginning: [new RoundBeginningHook_1.RoundBeginningHook()],
                phases: {
                    contribution: { afterPhase: [new ContributionAfterPhaseHook_1.ContributionAfterPhaseHook()] },
                    sanction: { phaseBeginning: [new SanctionPhaseBeginningHook_1.SanctionPhaseBeginningHook()], afterPhase: [new SanctionAfterPhaseHook_1.SanctionAfterPhaseHook()] },
                    results: { phaseBeginning: [new ResultsPhaseBeginningHook_1.ResultsPhaseBeginningHook()] },
                },
            },
            automatons: automata_1.automatons,
        });
    }
    /** The sanction phase is played only in the punishment or reward treatment. */
    buildGamePlan(...[config, definition]) {
        const plan = super.buildGamePlan(config, definition);
        return config.properties.primitive.sanctions ? plan : { ...plan, phases: plan.phases.filter(({ phase }) => phase !== "sanction") };
    }
    createInstance(...[id, type, config, definition, services]) {
        (0, checkConfiguration_1.checkConfiguration)(config);
        return new GameSpecificInstance_1.GameSpecificInstance(id, type, config, definition, this.buildGamePlan(config, definition), services, this.hooks);
    }
}
exports.GameSpecificLoader = GameSpecificLoader;
