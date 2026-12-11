# Check report: Public Goods, phase sanction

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

## Checks: 2 flagged

| Group | Check | Result | Detail |
|---|---|---|---|
| 1 Paperwork | Plan approved | pass | by the researcher on 2026-11-24 |
| 1 Paperwork | Contract complete | pass | all 12 fields filled in |
| 1 Paperwork | Sign-off: introduction | **FLAGGED** | docs/dev/checks/introduction.md is not signed off |
| 1 Paperwork | Sign-off: contribution | **FLAGGED** | docs/dev/checks/contribution.md is not signed off |
| 2 Schemas | ibex validate (structure, references) | pass |  |
| 2 Schemas | Manifest and examples agree | pass | 4 phases, 5 examples |
| 3 Build | npm run build (types, screens) | pass | 6.2 s |
| 4 Determinism | No chance, clock or kept state in the mechanics | pass | backend/src scanned |
| 4 Determinism | Replays twice the same | pass | ibex replay played the record twice with one outcome |
| 5 Phase alone | sanction.test.ts | pass | 25 test(s) pass; the contract names backend/tests/public_goods/sanction.test.ts, which does not exist |
| 6 Edge cases | Hand-written cases | pass | sanction.test.ts plays scripted cases |
| 7 Who sees what | Hidden values stay hidden: sanction | pass | checked by anonymity.test.ts |
| 8 Regression | Replay matches the committed outcome | pass |  |
| 8 Regression | npm test (every test) | pass | 131 tests in 7 files pass |


---

## Round 2

Round 2 stands for the phase: the first round that receives what an earlier round carried over. Messages: 4 x submit-sanctions (handled); ended by rules.

### Inputs

**Handed in by earlier phases** (`properties.computed`):

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| own.endowment | 20 | 20 | 20 | 20 |
| own.mpcr | 0.4 | 0.4 | 0.4 | 0.4 |
| own.balance | 20 | 30 | 25 | 15 |
| contributions.contribution | 20 | 13 | 0 | 20 |
| contributions.belief | none | none | none | none |
| contributions.submitted | yes | yes | yes | yes |


**Results of earlier rounds handed in:** 1 round(s).


**Messages from players**, in the order the server received them:

| Order | Game time (ms) | Player | Message | Content | Server's answer |
|---|---|---|---|---|---|
| 1 | 84 | P1 | submit-sanctions | {"points":[0,0,0]} | handled |
| 2 | 84 | P2 | submit-sanctions | {"points":[0,0,0]} | handled |
| 3 | 84 | P3 | submit-sanctions | {"points":[0,0,0]} | handled |
| 4 | 84 | P4 | submit-sanctions | {"points":[0,0,5]} | handled |


The phase ended: {"by":"rules","gametime":84,"after":4}.


### Game

Phase **sanction**, round 2. The rule: the phase's whole contract, as docs/dev/phases.md states it:

|  | Contract |
|---|---|
| Purpose | In the punishment or reward treatment, each player assigns points to the others. Without `sanctions` in the configuration the phase is not played |
| Components | `game:components/sanction` (new), `standard:phase_timeout` |
| Players send | `submit-sanctions {points}`, every player, once: one whole number, 0 or more, per row of other players shown to them. Refused, changing nothing: a second decision, a wrong number of rows, more than the budget in total |
| Server sends | `sanctions-confirmed {points}` or `sanctions-refused {reason}` to the sender; `sanctions-progress {answered}` (a count) to all |
| Stores | per player: the rows shown, the players behind them, their payoff before points, the points assigned |
| Ends when | all have decided, or after the configured time. A player who has not decided assigns none |
| Reads | `computed.contributions`, `primitive` |
| Writes for later phases | `computed.sanctions`: each player's points, with whom they are for |
| Each player may see | the others' contributions, highest first, without player numbers (with numbers and in player order if `revealIds`); their own payoff before points and their own points. **Not** who is behind an anonymous row, or anyone else's points |
| Automata | `sanctioner` spends its budget on the lowest contributor below itself (when points reward: on the highest); the others assign none |
| Test | `backend/tests/public_goods/sanction.test.ts` |
| Status | tested, screen done (2026-11-24) |


### Outputs

**Written for later phases** (in `properties.computed`): every value this phase writes, with its value before and after the phase. `sanctions` is read next by no later phase of the round (the end of the round clears it).

| Value | Player | Before this phase | After this phase |
|---|---|---|---|
| sanctions | P1 | (not set) | (empty) |
| sanctions | P2 | (not set) | (empty) |
| sanctions | P3 | (not set) | (empty) |
| sanctions.0.target | P4 | (not set) | 3 |
| sanctions.0.points | P4 | (not set) | 5 |


**Sent by the server**, in order:

| Order | To | Message | Content |
|---|---|---|---|
| 1 | all | set-timer | (empty) |
| 2 | all | phase-transition | {"round":2,"phase":"sanction"} |
| 3 | P1 | sanctions-confirmed | {"points":[0,0,0]} |
| 4 | all | sanctions-progress | {"answered":1} |
| 5 | P2 | sanctions-confirmed | {"points":[0,0,0]} |
| 6 | all | sanctions-progress | {"answered":2} |
| 7 | P3 | sanctions-confirmed | {"points":[0,0,0]} |
| 8 | all | sanctions-progress | {"answered":3} |
| 9 | P4 | sanctions-confirmed | {"points":[0,0,5]} |
| 10 | all | sanctions-progress | {"answered":4} |


**What each player was shown at the phase's end.** "(own)" stands for the viewing player's own number. A "-" means that player was not shown the value. Compare with "Each player may see" above.


Components:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| game:components/sanction.others.(own).0.player | none | none | none | none |
| game:components/sanction.others.(own).0.contribution | 20 | 20 | 20 | 20 |
| game:components/sanction.others.(own).1.player | none | none | none | none |
| game:components/sanction.others.(own).1.contribution | 13 | 20 | 20 | 13 |
| game:components/sanction.others.(own).2.player | none | none | none | none |
| game:components/sanction.others.(own).2.contribution | 0 | 0 | 13 | 0 |
| game:components/sanction.targets | (empty) | (empty) | (empty) | (empty) |
| game:components/sanction.payoffs.(own) | 21.2 | 28.2 | 41.2 | 21.2 |
| game:components/sanction.answers.(own) | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 | 0, 0, 5 |
| game:components/sanction.answered | 4 | 4 | 4 | 4 |
| standard:phase_timeout.expired | no | no | no | no |


Computed properties:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| totalRounds | 3 | 3 | 3 | 3 |
| own.(own).endowment | 20 | 20 | 20 | 20 |
| own.(own).mpcr | 0.4 | 0.4 | 0.4 | 0.4 |
| own.(own).balance | 20 | 30 | 25 | 15 |
| contributions.(own).contribution | 20 | 13 | 0 | 20 |
| contributions.(own).belief | none | none | none | none |
| contributions.(own).submitted | yes | yes | yes | yes |


---

## The other rounds

Rounds 1 and 3: the same messages and the same rule as round 2, on other numbers. Checked automatically (checks 5, 8 and 9), not shown.

---

## Sign-off

Checked by: ______________________  Date: ____________

<!-- ibex-checks sign-off: {"fingerprint":"1f7b5739b54fd619b3013fc1efd9901a5009c224d5b51847cded6eaa55545472","parts":{"backend/src/components/sanction/SanctionLoader.ts":"d9e9d5b42b2c4f731328f8dbb9efdbe65aed9c61c7329ead4403aded0f0e4696","backend/src/components/sanction/SanctionRuntime.ts":"aec951fa112715dc8d2a0af60c5656c958fb962d92c925311f966bedaf6a95c0","backend/src/components/sanction/SubmitSanctionsHandler.ts":"c1cb722dc61f7087895bb911da7df91e6a038930725142516a799e6eaae46771","backend/src/hooks/SanctionAfterPhaseHook.ts":"0f31d09a48b8a758cb9a50b2b4d4c0610303e44abd3946f59056140bd5bbcd67","backend/src/hooks/SanctionPhaseBeginningHook.ts":"78c1c5992a93a204d0ab0ed6ecdf7e2f0d4f3fde557cf0f75195ce4e7bcfa01f","backend/src/rules.ts":"b3380a24e4a6836e185e437aafafc493c827e84a44e10792606a4f4c3b30fd25","contract":"802ccf397b8c980db5ba3c3d404d7aea71137a062b21c1bff42fa3d081ba074f"}} -->
