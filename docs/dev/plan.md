# Public goods game: game plan

Status: approved by the researcher on 2026-11-24. Built from the setting
`01_public_goods_game.md`; the plan was reviewed with the finished game.

What the setting leaves open was filled with the simplest standard choice and is
marked **(assumed)**.

## The game in one paragraph

A group of players decides at the same time, round after round, how many of their
tokens to keep and how many to put into a public pool. The pool pays every player for
every token in it, whoever put it there:
payoff = endowment - contribution + MPCR x total contributions. Since a token in the
pool returns less than 1 to its owner but more than 1 to the group, keeping everything
pays each player and contributing everything pays the group. Treatments add a provision
threshold, punishment or reward points, or unequal endowments and returns.

## Roles and players

- One role, **member**. The group has as many players as the configuration lists, at
  least 2. The examples have 4, the first of the two standard sizes (4 and 6).
- One group per game, the same players in every round (partner matching).

## Rounds and phases

10 rounds in the examples **(assumed)**. Every phase runs in every round, except that the
sanction phase is played only in the punishment or reward treatment.

| Phase | Purpose | Ends when | Components (standard / custom) |
|---|---|---|---|
| introduction | Instructions, with this session's numbers | all ready | `standard:ready` |
| contribution | Each player puts tokens into the pool | all have decided, or 60 s | custom, `standard:phase_timeout` |
| sanction | Only with punishment or reward: each player assigns points to others | all have decided, or 60 s | custom, `standard:phase_timeout` |
| results | Payoffs, the group's contributions, the history | all ready, or 60 s | custom, `standard:ready`, `standard:phase_timeout` |

The 60 s are **(assumed)** and set in the configuration.

### Treatments: values in the configuration (`properties.primitive`)

| Value | Meaning | In the linear example |
|---|---|---|
| `endowment` | tokens per player and round | 20 **(assumed)** |
| `mpcr` | points per token in the pool, for every player | 0.4 **(assumed)** |
| `wholeTokens` | contributions are whole tokens, or any amount | true **(assumed)** |
| `elicitBeliefs` | players also state what they expect the others to contribute on average | false |
| `revealIds` | contributions are shown with player numbers | false (anonymous) |
| `threshold` `{amount, refund}` | the pool pays only from this total; below it contributions are returned (`refund`) or lost | absent |
| `sanctions` `{cost, effect, budget}` | points players may assign: what one costs the sender, how it changes the recipient's payoff (negative punishes, positive rewards), and how many a player may assign in a round | absent |
| `heterogeneous` `[{endowment, mpcr}]` | one entry per player, in place of `endowment` and `mpcr` | absent |

Treatments can be combined. A configuration is refused when the returns of the group do
not exceed 1 together (no social dilemma), when a threshold is out of the group's reach,
when whole tokens meet a fractional endowment, or when `heterogeneous` does not have one
entry per player. Each return must lie between 0 and 1.

### Rules

- **Contribution.** Between 0 and one's own endowment, once. A player who does not decide
  in time contributes 0 **(assumed)**.
- **Threshold.** From the threshold on, the pool pays as in the linear game **(assumed:
  the setting says "threshold (step-level), provision point")**.
- **Beliefs.** Between 0 and the others' average endowment. They are recorded and shown
  back as a payoff preview; they are not paid **(assumed)**.
- **Points.** Whole, 0 or more for each other player, at most `budget` in total. In the
  example a point costs 1 and takes 3, with a budget of 5 **(assumed)**. Every point
  costs the same **(assumed: the setting has a cost schedule c(p))**. Recipients learn
  how many points they received, not from whom **(assumed)**. No player is stopped at a
  payoff of 0, so a round's payoff can be negative in this treatment **(assumed)**.
- **Payoffs** are kept to two decimals **(assumed)**. One token kept is 1 point. The
  balance is the sum of all rounds, starting at 0 **(assumed)**.
- **Efficiency** = sum of payoffs / sum of endowments, after points.

## What each phase passes to the next

| From | To | What |
|---|---|---|
| contribution | sanction, results | every player's contribution and belief, and whether they decided in time |
| sanction | results | the points and whom they are for |
| results | next round | the balances |

## Who sees what, and when

- **introduction:** one's own endowment, return and balance. Unequal endowments and
  returns are known to all, but without saying whose they are (with player numbers if
  `revealIds`) **(assumed)**.
- **contribution:** only one's own decision, and how many players are still deciding.
- **sanction:** the others' contributions, highest first, without player numbers (in
  player order with numbers if `revealIds`); one's own payoff so far and own points.
- **results:** the pool, the efficiency, everyone's contribution and payoff in the same
  anonymous way, and one's own round in full. Nobody's balance but one's own.

Player numbers of anonymous players never reach a screen or a snapshot.

## Decisions

- **Values:** everything is fixed in the configuration. Nothing is drawn, in advance or
  during play. So the games of one treatment in a bots-only experiment are identical
  (the bots are deterministic); only the differences between treatments carry
  information there (2026-11-29).
- **Practice round, payment, final questionnaire:** none (see the last section).

## Data to export

The setting asks for the round-by-round payoffs. The tables and columns are
**(assumed)**.

| Table | One row per | Columns |
|---|---|---|
| payoffs | player and round | game, round, player, played_by, strategy, endowment, mpcr, contribution, group_total, provided, pool_return, refund, points_cost, points_effect, payoff, balance, efficiency, treatment |
| contributions | player and round (one decision) | game, round, player, contribution, belief, submitted |
| points | sender and recipient, punishment or reward only | game, round, sender, recipient, points, cost, effect |

`treatment` is `linear`, or the names of the treatments joined by `+`. `points` has no
rows for a player who did not decide in time.

## Who plays; what the test game shows

- **Bots** **(assumed)**: `free_rider` (contributes 0), `full_contributor` (everything),
  `conditional_cooperator` (half of the others' average endowment first, then what the
  others gave on average last round), and `sanctioner` (contributes everything and spends
  its whole budget on the lowest contributor below itself, or on the highest contributor
  when points reward). The first three never assign points.
- **A person** plays one seat on a PC. The game is not laid out for a phone.
- **AI players** are not set up.
- **Test game** (`shared/examples/automata.json`): one bot of each kind, three rounds, with
  punishment. It shows a conditional cooperator following the others (10, 13, 13), a free
  rider who earns less than the conditional cooperator because of the points, and a
  punisher who pays for them and ends last.

## What ibex cannot express here, and what we do instead

- **Groups and rematching:** one group per game. Stranger matching and several groups in
  a session are not possible; several groups are several games.
- **Phases that run once:** the instructions appear at the start of every round. The
  practice round and the final questionnaire are not built. The setting gives no
  questions for it.
- **Lottery provision and sequential contributions** (sub-variants of the threshold
  treatment) are not built: decisions are simultaneous and nothing is drawn.
- **Live monitor of all submissions** for the experimenter: not built. The dashboard
  shows the phase, and the data is exported after the game.
- **`PhaseProgressBar` and `RoleHeader`:** the ibex header already shows round, phase and
  player. **`TimerCountdown`:** the ibex header timer.

## How to run

1. In the workspace (two folders above `games/`): `npx ibex dev`, or `npx ibex start`
   (restart the server after a change to the game's server code: `npx ibex stop`, then
   `npx ibex dev`). Log in, then ☰ → Games → Open Public Goods. First start and login:
   ibex's `getting-started.md` (the server package's `docs/`).
2. **Play** one of the four games with three bots (linear, threshold, punishment,
   heterogeneous): you are player 1 for 10 rounds. **Run** "Bots only" to watch or to stop
   after a phase.
3. Without a browser, in the game's folder:
   `npx ibex run shared/examples/automata.json [--stop-after <phase>]`.
4. The finished game's data is exported from the server's pages. Tests: `npm test`,
   live: `npm run test:e2e`; everything a release needs: `npm run certify`.
