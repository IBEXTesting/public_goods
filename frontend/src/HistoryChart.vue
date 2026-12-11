<script setup lang="ts">
/** Own and average contribution over the rounds played. */
import { computed } from 'vue'
import { format, own, settledRounds, totalRounds } from './group'

const WIDTH = 640, HEIGHT = 240, LEFT = 40, RIGHT = 110, TOP = 12, BOTTOM = 36
const SERIES = [
  { key: 'own', name: 'You', color: '#2a78d6' },
  { key: 'average', name: 'Group average', color: '#eb6834' },
] as const

const rounds = computed(() => settledRounds.value.map((round, i) => ({ round: i + 1, own: round.own.contribution, average: round.average, payoff: round.own.payoff })))
const highest = computed(() => Math.max(own.value.endowment, ...rounds.value.map(({ average }) => average)))
const x = (round: number) => LEFT + ((round - 1) / Math.max(1, totalRounds.value! - 1)) * (WIDTH - LEFT - RIGHT)
const y = (tokens: number) => TOP + (1 - tokens / highest.value) * (HEIGHT - TOP - BOTTOM)
const ticks = computed(() => [0, highest.value / 2, highest.value])
const path = (key: 'own' | 'average') => rounds.value.map((r, i) => `${i ? 'L' : 'M'}${x(r.round)},${y(r[key])}`).join('')

/** The names at the ends of the lines, kept apart when the lines meet. */
const labels = computed(() => {
  const last = rounds.value[rounds.value.length - 1]
  const placed = SERIES.map((series) => ({ ...series, x: x(last.round) + 12, y: y(last[series.key]) }))
  const [upper, lower] = placed[0].y <= placed[1].y ? placed : [placed[1], placed[0]]
  if (lower.y - upper.y < 18) { upper.y -= 9; lower.y += 9 }
  return placed
})
</script>

<template>
  <section>
    <h2>Contributions so far</h2>
    <div class="scroll">
      <svg :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img" aria-label="Your contribution and the group average in each round">
        <g v-for="tick in ticks" :key="tick">
          <line :x1="LEFT" :x2="WIDTH - RIGHT" :y1="y(tick)" :y2="y(tick)" class="grid" />
          <text :x="LEFT - 8" :y="y(tick) + 5" text-anchor="end">{{ format(tick) }}</text>
        </g>
        <text v-for="round in totalRounds" :key="round" :x="x(round)" :y="HEIGHT - 12" text-anchor="middle">{{ round }}</text>
        <g v-for="series in SERIES" :key="series.key">
          <path :d="path(series.key)" :stroke="series.color" class="line" />
          <circle v-for="r in rounds" :key="r.round" :cx="x(r.round)" :cy="y(r[series.key])" r="4" :fill="series.color" class="dot" />
        </g>
        <text v-for="label in labels" :key="label.key" :x="label.x" :y="label.y + 5">{{ label.name }}</text>
        <rect
          v-for="r in rounds" :key="r.round" :x="x(r.round) - 14" :y="TOP" width="28" :height="HEIGHT - TOP - BOTTOM" fill="transparent"
        >
          <title>Round {{ r.round }}: you {{ format(r.own) }}, group average {{ format(r.average) }}, your payoff {{ format(r.payoff) }}</title>
        </rect>
      </svg>
    </div>
    <p class="legend">
      <span v-for="series in SERIES" :key="series.key"><i :style="{ background: series.color }" />{{ series.name }}</span>
      <span class="muted">tokens contributed, by round</span>
    </p>
    <details>
      <summary>Show as a table</summary>
      <div class="scroll">
        <table>
          <thead>
            <tr>
              <th class="number">Round</th>
              <th class="number">Your contribution</th>
              <th class="number">Group average</th>
              <th class="number">Your payoff</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in rounds" :key="r.round">
              <td class="number">{{ r.round }}</td>
              <td class="number">{{ format(r.own) }}</td>
              <td class="number">{{ format(r.average) }}</td>
              <td class="number">{{ format(r.payoff) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </details>
  </section>
</template>

<style scoped src="./phase.css"></style>
<style scoped>
svg { display: block; width: 100%; min-width: 30rem; }
svg text { font-size: 15px; fill: #4b5563; stroke: #fff; stroke-width: 4px; paint-order: stroke; }
.grid { stroke: var(--color-border); }
.line { fill: none; stroke-width: 2; stroke-linejoin: round; stroke-linecap: round; }
.dot { stroke: #fff; stroke-width: 2; }
.legend { display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; margin-top: 0.5rem; }
.legend i { display: inline-block; width: 1rem; height: 3px; margin-right: 0.5rem; vertical-align: middle; }
details { margin-top: 0.75rem; }
summary { min-height: 2.75rem; line-height: 2.75rem; cursor: pointer; }
</style>
