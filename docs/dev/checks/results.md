# Check report: Public Goods, phase results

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

## Checks: 3 flagged

| Group | Check | Result | Detail |
|---|---|---|---|
| 1 Paperwork | Plan approved | pass | by the researcher on 2026-11-24 |
| 1 Paperwork | Contract complete | pass | all 12 fields filled in |
| 1 Paperwork | Sign-off: introduction | **FLAGGED** | docs/dev/checks/introduction.md is not signed off |
| 1 Paperwork | Sign-off: contribution | **FLAGGED** | docs/dev/checks/contribution.md is not signed off |
| 1 Paperwork | Sign-off: sanction | **FLAGGED** | docs/dev/checks/sanction.md is not signed off |
| 2 Schemas | ibex validate (structure, references) | pass |  |
| 2 Schemas | Manifest and examples agree | pass | 4 phases, 5 examples |
| 3 Build | npm run build (types, screens) | pass | 6.5 s |
| 4 Determinism | No chance, clock or kept state in the mechanics | pass | backend/src scanned |
| 4 Determinism | Replays twice the same | pass | ibex replay played the record twice with one outcome |
| 5 Phase alone | results.test.ts | pass | 37 test(s) pass; the contract names backend/tests/public_goods/results.test.ts, which does not exist |
| 6 Edge cases | Hand-written cases | pass | results.test.ts plays scripted cases |
| 7 Who sees what | Hidden values stay hidden: results | pass | checked by anonymity.test.ts |
| 8 Regression | Replay matches the committed outcome | pass |  |
| 8 Regression | npm test (every test) | pass | 131 tests in 7 files pass |
| 9 Payoffs | Rule oracle | pass | 3 round(s) follow the rule |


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

## Round 2

Round 2 stands for the phase: the first round that receives what an earlier round carried over. Messages: 4 x ready (handled); ended by rules.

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
| sanctions | (empty) | (empty) | (empty) | - |
| sanctions.0.target | - | - | - | 3 |
| sanctions.0.points | - | - | - | 5 |


**Results of earlier rounds handed in:** 1 round(s).


**Messages from players**, in the order the server received them:

| Order | Game time (ms) | Player | Message | Content | Server's answer |
|---|---|---|---|---|---|
| 1 | 88 | P1 | ready | (empty) | handled |
| 2 | 88 | P2 | ready | (empty) | handled |
| 3 | 88 | P3 | ready | (empty) | handled |
| 4 | 88 | P4 | ready | (empty) | handled |


The phase ended: {"by":"rules","gametime":88,"after":4}.


### Game

Phase **results**, round 2. The rule: the phase's whole contract, as docs/dev/phases.md states it:

|  | Contract |
|---|---|
| Purpose | Settle the round and show it |
| Components | `game:components/results` (new, no messages), `standard:ready`, `standard:phase_timeout` |
| Players send | `ready` (each player; a repeat is harmless) |
| Server sends | the snapshot to each player, filtered for them; `ready-received` to all |
| Stores | the settled round: total, whether the pool paid, efficiency, every player's round in full, and the list of contributions and payoffs as each player sees it |
| Ends when | all players are ready, or after the configured time |
| Reads | `computed` (`own`, `contributions`, `sanctions`); `primitive` |
| Settles | payoff = endowment - contribution + refund + pool return - cost of points sent + effect of points received; balance += payoff |
| Writes for later phases | `results`: the settled round. The next round's `roundBeginning` hook takes the balance from it |
| Each player may see | the pool, the efficiency, their own round and earlier rounds in full, everyone's contribution and payoff without player numbers (with numbers if `revealIds`). Among equal contributions the viewer's own row comes first, so that the order tells nothing about numbers. **Not** another player's balance, belief or points, or who sent points |
| Automata | every strategy sends `ready` |
| Test | `backend/tests/public_goods/results.test.ts` |
| Status | tested, screen done (2026-11-24) |


### Outputs


**The round's result, settled by this phase** (in `results`): read next by the next round's introduction phase; after the last round it is the game's result.

| Value | Result |
|---|---|
| groupTotal | 53 |
| provided | yes |
| efficiency | 1.1475 |

| Field | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| endowment | 20 | 20 | 20 | 20 |
| contribution | 20 | 13 | 0 | 20 |
| belief | none | none | none | none |
| submitted | yes | yes | yes | yes |
| poolReturn | 21.2 | 21.2 | 21.2 | 21.2 |
| refund | 0 | 0 | 0 | 0 |
| pointsSent | 0 | 0 | 0 | 5 |
| sanctionCost | 0 | 0 | 0 | 5 |
| pointsReceived | 0 | 0 | 5 | 0 |
| sanctionEffect | 0 | 0 | -15 | 0 |
| payoff | 21.2 | 28.2 | 26.2 | 16.2 |
| balance | 41.2 | 58.2 | 51.2 | 31.2 |


**Sent by the server**, in order:

| Order | To | Message | Content |
|---|---|---|---|
| 1 | all | set-timer | (empty) |
| 2 | all | phase-transition | {"round":2,"phase":"results"} |
| 3 | all | ready-received | {"readyCount":1,"totalExpected":4} |
| 4 | all | ready-received | {"readyCount":2,"totalExpected":4} |
| 5 | all | ready-received | {"readyCount":3,"totalExpected":4} |
| 6 | all | ready-received | {"readyCount":4,"totalExpected":4} |


**What each player was shown at the phase's end.** "(own)" stands for the viewing player's own number. A "-" means that player was not shown the value. Compare with "Each player may see" above.


Components:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| game:components/results.settled.groupTotal | 53 | 53 | 53 | 53 |
| game:components/results.settled.provided | yes | yes | yes | yes |
| game:components/results.settled.efficiency | 1.1475 | 1.1475 | 1.1475 | 1.1475 |
| game:components/results.settled.players.(own).endowment | 20 | 20 | 20 | 20 |
| game:components/results.settled.players.(own).contribution | 20 | 13 | 0 | 20 |
| game:components/results.settled.players.(own).belief | none | none | none | none |
| game:components/results.settled.players.(own).submitted | yes | yes | yes | yes |
| game:components/results.settled.players.(own).poolReturn | 21.2 | 21.2 | 21.2 | 21.2 |
| game:components/results.settled.players.(own).refund | 0 | 0 | 0 | 0 |
| game:components/results.settled.players.(own).pointsSent | 0 | 0 | 0 | 5 |
| game:components/results.settled.players.(own).sanctionCost | 0 | 0 | 0 | 5 |
| game:components/results.settled.players.(own).pointsReceived | 0 | 0 | 5 | 0 |
| game:components/results.settled.players.(own).sanctionEffect | 0 | 0 | -15 | 0 |
| game:components/results.settled.players.(own).payoff | 21.2 | 28.2 | 26.2 | 16.2 |
| game:components/results.settled.players.(own).balance | 41.2 | 58.2 | 51.2 | 31.2 |
| game:components/results.settled.rows.(own).0.player | 1 | none | none | 4 |
| game:components/results.settled.rows.(own).0.contribution | 20 | 20 | 20 | 20 |
| game:components/results.settled.rows.(own).0.payoff | 21.2 | 21.2 | 21.2 | 16.2 |
| game:components/results.settled.rows.(own).1.player | none | none | none | none |
| game:components/results.settled.rows.(own).1.contribution | 20 | 20 | 20 | 20 |
| game:components/results.settled.rows.(own).1.payoff | 16.2 | 16.2 | 16.2 | 21.2 |
| game:components/results.settled.rows.(own).2.player | none | 2 | none | none |
| game:components/results.settled.rows.(own).2.contribution | 13 | 13 | 13 | 13 |
| game:components/results.settled.rows.(own).2.payoff | 28.2 | 28.2 | 28.2 | 28.2 |
| game:components/results.settled.rows.(own).3.player | none | none | 3 | none |
| game:components/results.settled.rows.(own).3.contribution | 0 | 0 | 0 | 0 |
| game:components/results.settled.rows.(own).3.payoff | 26.2 | 26.2 | 26.2 | 26.2 |
| standard:ready.readyPlayers | 1, 2, 3, 4 | 1, 2, 3, 4 | 1, 2, 3, 4 | 1, 2, 3, 4 |
| standard:ready.totalExpected | 4 | 4 | 4 | 4 |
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


This round's results:

| Value | P1 | P2 | P3 | P4 |
|---|---|---|---|---|
| round | 2 | 2 | 2 | 2 |
| settled.groupTotal | 53 | 53 | 53 | 53 |
| settled.provided | yes | yes | yes | yes |
| settled.efficiency | 1.1475 | 1.1475 | 1.1475 | 1.1475 |
| settled.players.(own).endowment | 20 | 20 | 20 | 20 |
| settled.players.(own).contribution | 20 | 13 | 0 | 20 |
| settled.players.(own).belief | none | none | none | none |
| settled.players.(own).submitted | yes | yes | yes | yes |
| settled.players.(own).poolReturn | 21.2 | 21.2 | 21.2 | 21.2 |
| settled.players.(own).refund | 0 | 0 | 0 | 0 |
| settled.players.(own).pointsSent | 0 | 0 | 0 | 5 |
| settled.players.(own).sanctionCost | 0 | 0 | 0 | 5 |
| settled.players.(own).pointsReceived | 0 | 0 | 5 | 0 |
| settled.players.(own).sanctionEffect | 0 | 0 | -15 | 0 |
| settled.players.(own).payoff | 21.2 | 28.2 | 26.2 | 16.2 |
| settled.players.(own).balance | 41.2 | 58.2 | 51.2 | 31.2 |
| settled.rows.(own).0.player | 1 | none | none | 4 |
| settled.rows.(own).0.contribution | 20 | 20 | 20 | 20 |
| settled.rows.(own).0.payoff | 21.2 | 21.2 | 21.2 | 16.2 |
| settled.rows.(own).1.player | none | none | none | none |
| settled.rows.(own).1.contribution | 20 | 20 | 20 | 20 |
| settled.rows.(own).1.payoff | 16.2 | 16.2 | 16.2 | 21.2 |
| settled.rows.(own).2.player | none | 2 | none | none |
| settled.rows.(own).2.contribution | 13 | 13 | 13 | 13 |
| settled.rows.(own).2.payoff | 28.2 | 28.2 | 28.2 | 28.2 |
| settled.rows.(own).3.player | none | none | 3 | none |
| settled.rows.(own).3.contribution | 0 | 0 | 0 | 0 |
| settled.rows.(own).3.payoff | 26.2 | 26.2 | 26.2 | 26.2 |


---

## The other rounds

Rounds 1 and 3: the same messages and the same rule as round 2, on other numbers. Checked automatically (checks 5, 8 and 9), not shown.

---

## Sign-off

Checked by: ______________________  Date: ____________

<!-- ibex-checks sign-off: {"fingerprint":"6a5cf76f3c3d5869e37a08cda97e90a21938e535026785ecee4c4629ccb427a8","parts":{"backend/src/components/results/ResultsLoader.ts":"c5d9343daf09d6d4fef62fee7f722ad661c7ce6dfa87011074423e593189f213","backend/src/components/results/ResultsRuntime.ts":"ece4c13befd79af119154afe437caf87cc5532499039923b386faff0506f1eb8","backend/src/hooks/ResultsPhaseBeginningHook.ts":"383664148060327ca705e0669f4cae4024ca9a3b0fef7851550a44a6bd8f0a59","backend/src/rules.ts":"b3380a24e4a6836e185e437aafafc493c827e84a44e10792606a4f4c3b30fd25","backend/src/settle.ts":"4c95833af681aa4cd0f4076fe6449fb9151f91bbe502d2a8d57cefcaad491e9b","contract":"037b1c9c3256832edb8654da314fa7cbff661b98beb75a7d0d0f538fc3ea666e"}} -->
