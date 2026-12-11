# Check report: Public Goods, phase contribution

The checks after this phase was built, then what the recorded test game did in it, **inputs, then the game's rule, then the outputs**, for one round that stands for the phase (the other rounds are checked automatically). Checks ran on 2026-12-09. Flagged checks do not stop the next phase: fix them, or write why they are accepted, before you sign off.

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

## Checks: 1 flagged

| Group | Check | Result | Detail |
|---|---|---|---|
| 1 Paperwork | Plan approved | pass | by the researcher on 2026-11-24 |
| 1 Paperwork | Contract complete | pass | all 12 fields filled in |
| 1 Paperwork | Sign-off: introduction | **FLAGGED** | docs/dev/checks/introduction.md is not signed off |
| 2 Schemas | ibex validate (structure, references) | pass |  |
| 2 Schemas | Manifest and examples agree | pass | 4 phases, 5 examples |
| 3 Build | npm run build (types, screens) | pass | 7.3 s |
| 4 Determinism | No chance, clock or kept state in the mechanics | pass | backend/src scanned |
| 4 Determinism | Replays twice the same | pass | ibex replay played the record twice with one outcome |
| 5 Phase alone | contribution.test.ts | pass | 41 test(s) pass; the contract names backend/tests/public_goods/contribution.test.ts, which does not exist |
| 6 Edge cases | Hand-written cases | pass | contribution.test.ts plays scripted cases |
| 7 Who sees what | Hidden values stay hidden: contribution | pass | checked by anonymity.test.ts, noninterference.test.ts |
| 8 Regression | Replay matches the committed outcome | pass |  |
| 8 Regression | npm test (every test) | pass | 131 tests in 7 files pass |


---

## Round 2

Round 2 stands for the phase: the first round that receives what an earlier round carried over. Messages: 4 x submit-contribution (handled); ended by rules.

### Inputs

**Handed in by earlier phases** (`properties.computed`):

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| own.endowment | 20 | 20 | 20 | 20 |
| own.mpcr | 0.4 | 0.4 | 0.4 | 0.4 |
| own.balance | 20 | 30 | 25 | 15 |


**Results of earlier rounds handed in:** 1 round(s).


**Messages from players**, in the order the server received them:

| Order | Game time (ms) | Player | Message | Content | Server's answer |
|---|---|---|---|---|---|
| 1 | 81 | P1 | submit-contribution | {"contribution":20} | handled |
| 2 | 81 | P2 | submit-contribution | {"contribution":13} | handled |
| 3 | 81 | P3 | submit-contribution | {"contribution":0} | handled |
| 4 | 81 | P4 | submit-contribution | {"contribution":20} | handled |


The phase ended: {"by":"rules","gametime":81,"after":4}.


### Game

Phase **contribution**, round 2. The rule: the phase's whole contract, as docs/dev/phases.md states it:

|  | Contract |
|---|---|
| Purpose | Each player puts tokens into the pool |
| Components | `game:components/contribution` (new), `standard:phase_timeout` |
| Players send | `submit-contribution {contribution, belief?}`, every player, once. Refused, changing nothing: a second decision, an amount outside 0 to one's endowment, parts of tokens when they must be whole, and, when beliefs are asked, a missing belief or one outside 0 to the others' average endowment. A belief that was not asked is ignored |
| Server sends | `contribution-confirmed {contribution, belief?}` or `contribution-refused {reason}` to the sender; `contribution-progress {answered}` (a count) to all |
| Stores | each player's contribution and belief |
| Ends when | all have decided, or after the configured time. A player who has not decided contributes 0 and is marked as not submitted |
| Reads | `computed.own`; `primitive` |
| Writes for later phases | `computed.contributions` |
| Each player may see | their own decision; how many have decided. **Not** anyone else's decision |
| Automata | `free_rider` 0; `full_contributor` and `sanctioner` everything; `conditional_cooperator` what it expects the others to give, up to its endowment, rounded down when tokens are whole. Expected: half of the others' average endowment, then their last average. It is also the belief all bots state |
| Test | `backend/tests/public_goods/contribution.test.ts` |
| Status | tested, screen done (2026-11-24) |


### Outputs

**Written for later phases** (in `properties.computed`): every value this phase writes, with its value before and after the phase. `contributions` is read next by the sanction phase.

| Value | Player | Before this phase | After this phase |
|---|---|---|---|
| contributions.contribution | P1 | (not set) | 20 |
| contributions.belief | P1 | (not set) | none |
| contributions.submitted | P1 | (not set) | yes |
| contributions.contribution | P2 | (not set) | 13 |
| contributions.belief | P2 | (not set) | none |
| contributions.submitted | P2 | (not set) | yes |
| contributions.contribution | P3 | (not set) | 0 |
| contributions.belief | P3 | (not set) | none |
| contributions.submitted | P3 | (not set) | yes |
| contributions.contribution | P4 | (not set) | 20 |
| contributions.belief | P4 | (not set) | none |
| contributions.submitted | P4 | (not set) | yes |


**Sent by the server**, in order:

| Order | To | Message | Content |
|---|---|---|---|
| 1 | all | set-timer | (empty) |
| 2 | all | phase-transition | {"round":2,"phase":"contribution"} |
| 3 | P1 | contribution-confirmed | {"contribution":20} |
| 4 | all | contribution-progress | {"answered":1} |
| 5 | P2 | contribution-confirmed | {"contribution":13} |
| 6 | all | contribution-progress | {"answered":2} |
| 7 | P3 | contribution-confirmed | {"contribution":0} |
| 8 | all | contribution-progress | {"answered":3} |
| 9 | P4 | contribution-confirmed | {"contribution":20} |
| 10 | all | contribution-progress | {"answered":4} |


**What each player was shown at the phase's end.** "(own)" stands for the viewing player's own number. A "-" means that player was not shown the value. Compare with "Each player may see" above.


Components:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| game:components/contribution.contributions.(own).contribution | 20 | 13 | 0 | 20 |
| game:components/contribution.contributions.(own).belief | none | none | none | none |
| game:components/contribution.contributions.(own).submitted | yes | yes | yes | yes |
| game:components/contribution.answered | 4 | 4 | 4 | 4 |
| standard:phase_timeout.expired | no | no | no | no |


Computed properties:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| totalRounds | 3 | 3 | 3 | 3 |
| own.(own).endowment | 20 | 20 | 20 | 20 |
| own.(own).mpcr | 0.4 | 0.4 | 0.4 | 0.4 |
| own.(own).balance | 20 | 30 | 25 | 15 |


---

## The other rounds

Rounds 1 and 3: the same messages and the same rule as round 2, on other numbers. Checked automatically (checks 5, 8 and 9), not shown.

---

## Sign-off

Checked by: ______________________  Date: ____________

<!-- ibex-checks sign-off: {"fingerprint":"1ff3ee5db7cabffef3cd786a204f221077ec728027eacdaed055f14187d8ae07","parts":{"backend/src/components/contribution/ContributionLoader.ts":"5244a1ca9c97ad62c0995b2bb42eeb60928571b45d184ddcc430c9b0751c4d02","backend/src/components/contribution/ContributionRuntime.ts":"be3dee06e66ee27440826773ea83218895b584d281ad8e247dd91d51d4455f51","backend/src/components/contribution/SubmitContributionHandler.ts":"9e705d80da3a4d62d8e6b10f85e9c190a7999f58d912705e41e766665992a28b","backend/src/hooks/ContributionAfterPhaseHook.ts":"bfa33b9f8b41803044bd0cb18d4bcc3158b73945e8b8b9b30757091da643b73a","backend/src/rules.ts":"b3380a24e4a6836e185e437aafafc493c827e84a44e10792606a4f4c3b30fd25","contract":"4ebd00d08381ad66af3f6404b86a1000f24d3c07e4be82247354388bba9c52a5"}} -->
