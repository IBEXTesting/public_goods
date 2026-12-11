<script setup lang="ts">
import { computed } from 'vue'
import { gameOver, playerNumber } from '@ibex-tudelft/ibex-std/client'
import { IntroductionPhase as ReadyButton } from '@ibex-tudelft/ibex-std/client'
import { format, groupEndowment, pointName, settledRounds, signed, treatment } from '../../group'
import HistoryChart from '../../HistoryChart.vue'
import OwnLine from '../../OwnLine.vue'

const settled = computed(() => settledRounds.value.at(-1))

/** What this player's payoff is made of. */
const lines = computed(() => {
  const lines: [string, number][] = []
  if (!settled.value) return lines
  const { endowment, contribution, poolReturn, refund, pointsSent, sanctionCost, pointsReceived, sanctionEffect } = settled.value.own
  lines.push(['Tokens kept', endowment - contribution])
  if (settled.value.provided) lines.push([`Return from the pool of ${format(settled.value.groupTotal)} tokens`, poolReturn])
  else lines.push(refund ? ['Contribution returned', refund] : ['Return from the pool', 0])
  if (pointsSent) lines.push([`Cost of the ${pointsSent} ${pointName.value} you assigned`, -sanctionCost])
  if (pointsReceived) lines.push([`Effect of the ${pointsReceived} ${pointName.value} you received`, sanctionEffect])
  return lines
})

const highest = computed(() => Math.max(1, ...settled.value!.rows.map(({ contribution }) => contribution)))
const percentOf = (part: number, whole: number) => `${(part / whole) * 100}%`
</script>

<template>
  <div v-if="settled && treatment" class="phase">
    <OwnLine :balance="settled.own.balance" />

    <section>
      <h2>Your round</h2>
      <table>
        <tbody>
          <tr v-for="[text, points] in lines" :key="text">
            <td>{{ text }}</td>
            <td class="number">{{ signed(points) }}</td>
          </tr>
          <tr class="total">
            <td>Payoff</td>
            <td class="number">{{ signed(settled.own.payoff) }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="lines">
      <h2>The group</h2>
      <template v-if="treatment.threshold">
        <div class="bar" aria-hidden="true">
          <div class="fill" :style="{ width: percentOf(settled.groupTotal, groupEndowment) }" />
          <div class="marker" :style="{ left: percentOf(treatment.threshold.amount, groupEndowment) }" />
        </div>
        <p>
          The pool holds {{ format(settled.groupTotal) }} of {{ format(groupEndowment) }} tokens.
          The threshold of {{ format(treatment.threshold.amount) }} (the mark) was {{ settled.provided ? 'reached' : 'not reached' }}.
        </p>
      </template>
      <p>Efficiency: <strong>{{ format(settled.efficiency) }}</strong> (all payoffs divided by all endowments)</p>
      <div class="scroll">
        <table>
          <thead>
            <tr>
              <th>Player</th>
              <th>Contribution</th>
              <th class="number">Payoff</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(row, i) in settled.rows" :key="i" :class="{ me: row.player === playerNumber }">
              <td>{{ row.player === playerNumber ? `${row.player} (you)` : row.player ?? 'other' }}</td>
              <td>
                <div class="contribution">
                  <div class="track"><div class="fill" :style="{ width: percentOf(row.contribution, highest) }" /></div>
                  <span>{{ format(row.contribution) }}</span>
                </div>
              </td>
              <td class="number">{{ format(row.payoff) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <HistoryChart v-if="settledRounds.length > 1" />

    <ReadyButton v-if="!gameOver" class="ready" />
  </div>
</template>

<style scoped src="../../phase.css"></style>
<style scoped>
.bar { position: relative; height: 1rem; border-radius: 4px; background: #e5e7eb; }
.fill { height: 100%; border-radius: 0 4px 4px 0; background: #2a78d6; }
.marker { position: absolute; top: -0.25rem; bottom: -0.25rem; width: 2px; background: var(--color-text); }
.contribution { display: flex; align-items: center; gap: 0.75rem; }
.track { width: 12rem; height: 0.75rem; }
</style>
