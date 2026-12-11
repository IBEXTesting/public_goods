<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePhaseComponent } from '@ibex-tudelft/ibex-std/client'
import { contribution, format, groupSize, pointName, signed, treatment } from '../../group'
import OwnLine from '../../OwnLine.vue'
import { sanctionHandler } from './SanctionPhase.handlers'

const { state, send } = usePhaseComponent('game:components/sanction', sanctionHandler)

const points = ref<(number | '')[]>(state.value.others.map(() => 0))
const rule = computed(() => treatment.value!.sanctions!)
const total = computed(() => points.value.reduce<number>((sum, p) => sum + (p || 0), 0))
const valid = computed(() => points.value.every((p) => p === '' || (Number.isInteger(p) && p >= 0)) && total.value <= rule.value.budget)
const submit = () => send('submit-sanctions', { points: points.value.map((p) => p || 0) })
const sent = (assigned: number[]) => assigned.reduce((sum, p) => sum + p, 0)
</script>

<template>
  <div v-if="treatment?.sanctions && contribution" class="phase">
    <OwnLine />

    <section class="lines">
      <h2>Contributions</h2>
      <p>You contributed {{ format(contribution.contribution) }} tokens. Your payoff before {{ pointName }}: <strong>{{ format(state.payoff) }}</strong> points.</p>
      <p v-if="state.mine">You assigned {{ sent(state.mine) }} {{ pointName }}. Waiting for the others.</p>
      <template v-else>
        <p>
          You may assign up to {{ rule.budget }} {{ pointName }}. Each one costs you {{ format(rule.cost) }} and changes the recipient's payoff by {{ signed(rule.effect) }}.
        </p>
        <div class="scroll">
          <table>
            <thead>
              <tr>
                <th v-if="treatment.revealIds">Player</th>
                <th>Contribution</th>
                <th>Your {{ pointName }}</th>
                <th class="number">Effect on their payoff</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(other, row) in state.others" :key="row">
                <td v-if="treatment.revealIds">{{ other.player }}</td>
                <td>{{ format(other.contribution) }}</td>
                <td>
                  <input
                    v-model.number="points[row]" type="number" min="0" :max="rule.budget" step="1"
                    :aria-label="`${pointName} for ${other.player ? `player ${other.player}` : `the player who contributed ${format(other.contribution)}`}`"
                  />
                </td>
                <td class="number">{{ signed(rule.effect * (points[row] || 0)) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>Cost to you: <strong>{{ format(rule.cost * total) }}</strong> points ({{ total }} of {{ rule.budget }} assigned)</p>
      </template>
    </section>

    <div v-if="!state.mine" class="actions">
      <button class="primary" :disabled="!valid" @click="submit">{{ total ? `Assign ${total} ${pointName}` : `Assign no ${pointName}` }}</button>
    </div>

    <p v-if="state.refusal" class="refusal" role="alert">{{ state.refusal }}</p>
    <p class="muted">{{ groupSize - state.answered }} of {{ groupSize }} players still deciding</p>
  </div>
</template>

<style scoped src="../../phase.css"></style>
<style scoped>
td { padding-top: 0.25rem; padding-bottom: 0.25rem; }
</style>
