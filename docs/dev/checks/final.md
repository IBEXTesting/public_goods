# Final check: Public Goods

The whole game, once its last phase is built. The checks below ran on 2026-12-09. Flagged checks do not stop anything: fix them, or write next to them why they are accepted, before you sign off.

|  |  |
|---|---|
| Game | local.public_goods |
| Recorded test game | `automata` (3 round(s)) |
| Players | P1 full_contributor, P2 conditional_cooperator, P3 free_rider, P4 sanctioner |
| ibex | 0.16.0 |
| Plan | [plan.md](../plan.md) |
| Contracts | [phases.md](../phases.md) |


### Configuration the game read

| Value | Setting |
|---|---|
| endowment | 20 |
| mpcr | 0.4 |
| wholeTokens | yes |
| elicitBeliefs | no |
| revealIds | no |
| sanctions.cost | 1 |
| sanctions.effect | -3 |
| sanctions.budget | 5 |


---

## Checks: 4 flagged

| Group | Check | Result | Detail |
|---|---|---|---|
| 1 Paperwork | Plan approved | pass | by the researcher on 2026-11-24 |
| 1 Paperwork | Sign-off: introduction | **FLAGGED** | docs/dev/checks/introduction.md is not signed off |
| 1 Paperwork | Sign-off: contribution | **FLAGGED** | docs/dev/checks/contribution.md is not signed off |
| 1 Paperwork | Sign-off: sanction | **FLAGGED** | docs/dev/checks/sanction.md is not signed off |
| 1 Paperwork | Sign-off: results | **FLAGGED** | docs/dev/checks/results.md is not signed off |
| 2 Schemas | ibex validate (structure, references) | pass |  |
| 2 Schemas | Manifest and examples agree | pass | 4 phases, 5 examples |
| 3 Build | npm run build (types, screens) | pass | 6.8 s |
| 4 Determinism | No chance, clock or kept state in the mechanics | pass | backend/src scanned |
| 4 Determinism | Replays twice the same | pass | ibex replay played the record twice with one outcome |
| 7 Who sees what | Hidden values stay hidden: introduction | pass | checked by anonymity.test.ts |
| 7 Who sees what | Hidden values stay hidden: contribution | pass | checked by anonymity.test.ts, noninterference.test.ts |
| 7 Who sees what | Hidden values stay hidden: sanction | pass | checked by anonymity.test.ts |
| 7 Who sees what | Hidden values stay hidden: results | pass | checked by anonymity.test.ts |
| 8 Regression | Replay matches the committed outcome | pass |  |
| 8 Regression | npm test (every test) | pass | 131 tests in 7 files pass |
| 9 Payoffs | Rule oracle | pass | 3 round(s) follow the rule |
| 10 Examples | A Run example (automata only) | pass | automata |
| 10 Examples | A Play example (one human seat) | pass | person, threshold, punishment, heterogeneous |
| 11 Live | npm run test:e2e (live game, timers) | pass | 1 test(s) pass, 3.5 s |
| 12 Robustness | checkSaves | pass | a saved and restored game ends the same (saves.test.ts) |
| 12 Robustness | checkIsolation | pass | games running together do not reach each other (isolation.test.ts) |
| 13 Data | Exporter registered | pass | compare its columns with the plan's "Data to export" by hand |


---

## Phase sign-offs

| Phase | Sign-off | By |
|---|---|---|
| introduction | not signed |  |
| contribution | not signed |  |
| sanction | not signed |  |
| results | not signed |  |


---

## Payoffs recomputed from the plan's rule

The rule is written out again in `checks/oracle.mjs`, apart from the game's code: the inputs, then the rule's values next to the game's. All 3 rounds follow the rule; round 2 is shown.

### Round 2: Does every player's payoff follow the plan's payoff rule? **Pass.**

**Inputs:**

| Input | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| endowments | 20 | 20 | 20 | 20 |
| mpcr | 0.4 | 0.4 | 0.4 | 0.4 |
| contributions | 20 | 13 | 0 | 20 |
| points sent | 0 | 0 | 0 | 5 |
| points received | 0 | 0 | 5 | 0 |

| Input | All players |
|---|---|
| threshold | none |
| sanctions.cost | 1 |
| sanctions.effect | -3 |
| sanctions.budget | 5 |


**Expected by the rule, and what the game settled:**

| Value | Rule | Game |  |
|---|---|---|---|
| groupTotal | 53 | 53 | same |
| provided | yes | yes | same |
| players.1.contribution | 20 | 20 | same |
| players.1.poolReturn | 21.2 | 21.2 | same |
| players.1.refund | 0 | 0 | same |
| players.1.sanctionCost | 0 | 0 | same |
| players.1.sanctionEffect | 0 | 0 | same |
| players.1.payoff | 21.2 | 21.2 | same |
| players.1.balance | 41.2 | 41.2 | same |
| players.2.contribution | 13 | 13 | same |
| players.2.poolReturn | 21.2 | 21.2 | same |
| players.2.refund | 0 | 0 | same |
| players.2.sanctionCost | 0 | 0 | same |
| players.2.sanctionEffect | 0 | 0 | same |
| players.2.payoff | 28.2 | 28.2 | same |
| players.2.balance | 58.2 | 58.2 | same |
| players.3.contribution | 0 | 0 | same |
| players.3.poolReturn | 21.2 | 21.2 | same |
| players.3.refund | 0 | 0 | same |
| players.3.sanctionCost | 0 | 0 | same |
| players.3.sanctionEffect | -15 | -15 | same |
| players.3.payoff | 26.2 | 26.2 | same |
| players.3.balance | 51.2 | 51.2 | same |
| players.4.contribution | 20 | 20 | same |
| players.4.poolReturn | 21.2 | 21.2 | same |
| players.4.refund | 0 | 0 | same |
| players.4.sanctionCost | 5 | 5 | same |
| players.4.sanctionEffect | 0 | 0 | same |
| players.4.payoff | 16.2 | 16.2 | same |
| players.4.balance | 31.2 | 31.2 | same |
| efficiency | 1.15 | 1.15 | same |


---

## Sign-off

Checked by: ______________________  Date: ____________

<!-- ibex-checks sign-off: {"fingerprint":"d81bb1f7e73d69667cf19ad74565cef2dff019baf8df183845a5e645cb96c1c7","parts":{"backend/src/GameSpecificExporter.ts":"ff83b01c2fb4bbcdb92c34d99ac2e938bf99128440c9d2c51e03f8154d333636","backend/src/GameSpecificInstance.ts":"465b69c7107049906d86f3d8238106d85c83e6e7c9694719a5d3f20661f1ea2c","backend/src/GameSpecificLoader.ts":"8229da124e3a771e505e00d5eba91ddf5a8dbe82b874c48a2665efc0e3a36272","backend/src/automata/index.ts":"7e00631f079560758ee4df46be087f4706883447d2c2c0ae350647536b66bf38","backend/src/checkConfiguration.ts":"ba10088e1c58f8e9f889374c1b0c6621d7efddb6225dc90646c8f94408bdd5ea","backend/src/components/contribution/ContributionLoader.ts":"5244a1ca9c97ad62c0995b2bb42eeb60928571b45d184ddcc430c9b0751c4d02","backend/src/components/contribution/ContributionRuntime.ts":"be3dee06e66ee27440826773ea83218895b584d281ad8e247dd91d51d4455f51","backend/src/components/contribution/SubmitContributionHandler.ts":"9e705d80da3a4d62d8e6b10f85e9c190a7999f58d912705e41e766665992a28b","backend/src/components/results/ResultsLoader.ts":"c5d9343daf09d6d4fef62fee7f722ad661c7ce6dfa87011074423e593189f213","backend/src/components/results/ResultsRuntime.ts":"ece4c13befd79af119154afe437caf87cc5532499039923b386faff0506f1eb8","backend/src/components/sanction/SanctionLoader.ts":"d9e9d5b42b2c4f731328f8dbb9efdbe65aed9c61c7329ead4403aded0f0e4696","backend/src/components/sanction/SanctionRuntime.ts":"aec951fa112715dc8d2a0af60c5656c958fb962d92c925311f966bedaf6a95c0","backend/src/components/sanction/SubmitSanctionsHandler.ts":"c1cb722dc61f7087895bb911da7df91e6a038930725142516a799e6eaae46771","backend/src/hooks/ContributionAfterPhaseHook.ts":"bfa33b9f8b41803044bd0cb18d4bcc3158b73945e8b8b9b30757091da643b73a","backend/src/hooks/ResultsPhaseBeginningHook.ts":"383664148060327ca705e0669f4cae4024ca9a3b0fef7851550a44a6bd8f0a59","backend/src/hooks/RoundBeginningHook.ts":"0ef1a8ec90300f6f90caf367cad7d6a4157ee8e7a006e6ee0b7999d5224210dd","backend/src/hooks/SanctionAfterPhaseHook.ts":"0f31d09a48b8a758cb9a50b2b4d4c0610303e44abd3946f59056140bd5bbcd67","backend/src/hooks/SanctionPhaseBeginningHook.ts":"78c1c5992a93a204d0ab0ed6ecdf7e2f0d4f3fde557cf0f75195ce4e7bcfa01f","backend/src/index.ts":"19d5f0bc23b75424531bf92fa00d21617782f4b7c5d1b8a2b3408fe52587be09","backend/src/rules.ts":"b3380a24e4a6836e185e437aafafc493c827e84a44e10792606a4f4c3b30fd25","backend/src/settle.ts":"4c95833af681aa4cd0f4076fe6449fb9151f91bbe502d2a8d57cefcaad491e9b","checks/oracle.mjs":"061a1f5128f025661942b310f5349b8eabf0180c97f4624aea313cbe1d27dad0","contract: contribution":"4ebd00d08381ad66af3f6404b86a1000f24d3c07e4be82247354388bba9c52a5","contract: introduction":"e570471b08c147429036201c47c3652193d3274918621eba195fdcb205ad2c12","contract: results":"037b1c9c3256832edb8654da314fa7cbff661b98beb75a7d0d0f538fc3ea666e","contract: sanction":"802ccf397b8c980db5ba3c3d404d7aea71137a062b21c1bff42fa3d081ba074f"}} -->
