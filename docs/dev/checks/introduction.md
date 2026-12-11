# Check report: Public Goods, phase introduction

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

## Checks: all pass

| Group | Check | Result | Detail |
|---|---|---|---|
| 1 Paperwork | Plan approved | pass | by the researcher on 2026-11-24 |
| 1 Paperwork | Contract complete | pass | all 12 fields filled in |
| 2 Schemas | ibex validate (structure, references) | pass |  |
| 2 Schemas | Manifest and examples agree | pass | 4 phases, 5 examples |
| 3 Build | npm run build (types, screens) | pass | 6.3 s |
| 4 Determinism | No chance, clock or kept state in the mechanics | pass | backend/src scanned |
| 4 Determinism | Replays twice the same | pass | ibex replay played the record twice with one outcome |
| 5 Phase alone | contribution.test.ts | pass | 41 test(s) pass; the contract names backend/tests/public_goods/contribution.test.ts, which does not exist |
| 6 Edge cases | Hand-written cases | pass | contribution.test.ts plays scripted cases |
| 7 Who sees what | Hidden values stay hidden: introduction | pass | checked by anonymity.test.ts |
| 8 Regression | Replay matches the committed outcome | pass |  |
| 8 Regression | npm test (every test) | pass | 131 tests in 7 files pass |


---

## Round 2

Round 2 stands for the phase: the first round that receives what an earlier round carried over. Messages: 4 x ready (handled); ended by rules.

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
| 1 | 79 | P1 | ready | (empty) | handled |
| 2 | 79 | P2 | ready | (empty) | handled |
| 3 | 79 | P3 | ready | (empty) | handled |
| 4 | 79 | P4 | ready | (empty) | handled |


The phase ended: {"by":"rules","gametime":79,"after":4}.


### Game

Phase **introduction**, round 2. The rule: the phase's whole contract, as docs/dev/phases.md states it:

|  | Contract |
|---|---|
| Purpose | Every player reads the instructions, with the session's numbers, and confirms they are ready |
| Components | `standard:ready` |
| Players send | `ready` (each player; a repeat is harmless) |
| Server sends | the snapshot to each player, filtered for them; `ready-received` to all |
| Stores | `ReadyState.readyPlayers` |
| Ends when | all players are ready. No timer |
| Reads | the configuration; the last round's balances in `results` |
| Writes for later phases | before the phase, a `roundBeginning` hook writes `computed.own` (per player: endowment, return, balance) |
| Each player may see | their own endowment, return and balance; the treatment; with unequal endowments, all of them sorted and without player numbers (in player order if `revealIds`). **Not** another player's balance |
| Automata | every strategy sends `ready` |
| Test | `backend/tests/public_goods/contribution.test.ts` |
| Status | tested, screen done (2026-11-24) |


### Outputs

**Written for later phases** (in `properties.computed`): every value this phase writes, with its value before and after the phase. `own` is read next by the contribution phase. `own` is written before the phase starts (by a hook, as the contract says), so the values are the same before and after.

| Value | Player | Before this phase | After this phase |
|---|---|---|---|
| own.endowment | P1 | 20 | 20 |
| own.mpcr | P1 | 0.4 | 0.4 |
| own.balance | P1 | 20 | 20 |
| own.endowment | P2 | 20 | 20 |
| own.mpcr | P2 | 0.4 | 0.4 |
| own.balance | P2 | 30 | 30 |
| own.endowment | P3 | 20 | 20 |
| own.mpcr | P3 | 0.4 | 0.4 |
| own.balance | P3 | 25 | 25 |
| own.endowment | P4 | 20 | 20 |
| own.mpcr | P4 | 0.4 | 0.4 |
| own.balance | P4 | 15 | 15 |


**Sent by the server**, in order:

| Order | To | Message | Content |
|---|---|---|---|
| 1 | all | phase-transition | {"round":2,"phase":"introduction"} |
| 2 | all | ready-received | {"readyCount":1,"totalExpected":4} |
| 3 | all | ready-received | {"readyCount":2,"totalExpected":4} |
| 4 | all | ready-received | {"readyCount":3,"totalExpected":4} |
| 5 | all | ready-received | {"readyCount":4,"totalExpected":4} |


**What each player was shown at the phase's end.** "(own)" stands for the viewing player's own number. A "-" means that player was not shown the value. Compare with "Each player may see" above.


Components:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| standard:ready.readyPlayers | 1, 2, 3, 4 | 1, 2, 3, 4 | 1, 2, 3, 4 | 1, 2, 3, 4 |
| standard:ready.totalExpected | 4 | 4 | 4 | 4 |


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

<!-- ibex-checks sign-off: {"fingerprint":"9a9d65ca5361967e9bcc44cbdec43cb67f726a70ee798518ce55dc4ae8425b0f","parts":{"backend/src/hooks/RoundBeginningHook.ts":"0ef1a8ec90300f6f90caf367cad7d6a4157ee8e7a006e6ee0b7999d5224210dd","backend/src/rules.ts":"b3380a24e4a6836e185e437aafafc493c827e84a44e10792606a4f4c3b30fd25","contract":"e570471b08c147429036201c47c3652193d3274918621eba195fdcb205ad2c12"}} -->
