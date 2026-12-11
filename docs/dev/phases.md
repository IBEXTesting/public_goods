# Public goods game: phase contracts

The rules are in [plan.md](plan.md). Written with the build, not agreed beforehand: the
researcher asked for the whole game and reviews it finished.

## introduction

| | |
|---|---|
| **Purpose** | Every player reads the instructions, with the session's numbers, and confirms they are ready |
| **Components** | `standard:ready` |
| **Players send** | `ready` (each player; a repeat is harmless) |
| **Server sends** | the snapshot to each player, filtered for them; `ready-received` to all |
| **Stores** | `ReadyState.readyPlayers` |
| **Ends when** | all players are ready. No timer |
| **Reads** | the configuration; the last round's balances in `results` |
| **Writes for later phases** | before the phase, a `roundBeginning` hook writes `computed.own` (per player: endowment, return, balance) |
| **Each player may see** | their own endowment, return and balance; the treatment; with unequal endowments, all of them sorted and without player numbers (in player order if `revealIds`). **Not** another player's balance |
| **Automata** | every strategy sends `ready` |
| **Test** | `backend/tests/public_goods/contribution.test.ts` |
| **Status** | tested, screen done (2026-11-24) |

## contribution

| | |
|---|---|
| **Purpose** | Each player puts tokens into the pool |
| **Components** | `game:components/contribution` (new), `standard:phase_timeout` |
| **Players send** | `submit-contribution {contribution, belief?}`, every player, once. Refused, changing nothing: a second decision, an amount outside 0 to one's endowment, parts of tokens when they must be whole, and, when beliefs are asked, a missing belief or one outside 0 to the others' average endowment. A belief that was not asked is ignored |
| **Server sends** | `contribution-confirmed {contribution, belief?}` or `contribution-refused {reason}` to the sender; `contribution-progress {answered}` (a count) to all |
| **Stores** | each player's contribution and belief |
| **Ends when** | all have decided, or after the configured time. A player who has not decided contributes 0 and is marked as not submitted |
| **Reads** | `computed.own`; `primitive` |
| **Writes for later phases** | `computed.contributions` |
| **Each player may see** | their own decision; how many have decided. **Not** anyone else's decision |
| **Automata** | `free_rider` 0; `full_contributor` and `sanctioner` everything; `conditional_cooperator` what it expects the others to give, up to its endowment, rounded down when tokens are whole. Expected: half of the others' average endowment, then their last average. It is also the belief all bots state |
| **Test** | `backend/tests/public_goods/contribution.test.ts` |
| **Status** | tested, screen done (2026-11-24) |

## sanction

| | |
|---|---|
| **Purpose** | In the punishment or reward treatment, each player assigns points to the others. Without `sanctions` in the configuration the phase is not played |
| **Components** | `game:components/sanction` (new), `standard:phase_timeout` |
| **Players send** | `submit-sanctions {points}`, every player, once: one whole number, 0 or more, per row of other players shown to them. Refused, changing nothing: a second decision, a wrong number of rows, more than the budget in total |
| **Server sends** | `sanctions-confirmed {points}` or `sanctions-refused {reason}` to the sender; `sanctions-progress {answered}` (a count) to all |
| **Stores** | per player: the rows shown, the players behind them, their payoff before points, the points assigned |
| **Ends when** | all have decided, or after the configured time. A player who has not decided assigns none |
| **Reads** | `computed.contributions`, `primitive` |
| **Writes for later phases** | `computed.sanctions`: each player's points, with whom they are for |
| **Each player may see** | the others' contributions, highest first, without player numbers (with numbers and in player order if `revealIds`); their own payoff before points and their own points. **Not** who is behind an anonymous row, or anyone else's points |
| **Automata** | `sanctioner` spends its budget on the lowest contributor below itself (when points reward: on the highest); the others assign none |
| **Test** | `backend/tests/public_goods/sanction.test.ts` |
| **Status** | tested, screen done (2026-11-24) |

## results

| | |
|---|---|
| **Purpose** | Settle the round and show it |
| **Components** | `game:components/results` (new, no messages), `standard:ready`, `standard:phase_timeout` |
| **Players send** | `ready` (each player; a repeat is harmless) |
| **Server sends** | the snapshot to each player, filtered for them; `ready-received` to all |
| **Stores** | the settled round: total, whether the pool paid, efficiency, every player's round in full, and the list of contributions and payoffs as each player sees it |
| **Ends when** | all players are ready, or after the configured time |
| **Reads** | `computed` (`own`, `contributions`, `sanctions`); `primitive` |
| **Settles** | payoff = endowment - contribution + refund + pool return - cost of points sent + effect of points received; balance += payoff |
| **Writes for later phases** | `results`: the settled round. The next round's `roundBeginning` hook takes the balance from it |
| **Each player may see** | the pool, the efficiency, their own round and earlier rounds in full, everyone's contribution and payoff without player numbers (with numbers if `revealIds`). Among equal contributions the viewer's own row comes first, so that the order tells nothing about numbers. **Not** another player's balance, belief or points, or who sent points |
| **Automata** | every strategy sends `ready` |
| **Test** | `backend/tests/public_goods/results.test.ts` |
| **Status** | tested, screen done (2026-11-24) |
