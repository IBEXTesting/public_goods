<script setup lang="ts">
import { computed, ref } from 'vue'
import { usePhaseComponent } from '@ibex-tudelft/ibex-std/client'
import { format, groupEndowment, groupSize, own, treatment } from '../../group'
import OwnLine from '../../OwnLine.vue'
import { contributionHandler } from './ContributionPhase.handlers'

const { state, send } = usePhaseComponent('game:components/contribution', contributionHandler)

/** Empty until the player chooses, so that no amount is suggested. */
const tokens = ref<number | ''>('')
const belief = ref<number | ''>('')
const highestBelief = computed(() => Math.round(((groupEndowment.value - own.value.endowment) / (groupSize.value - 1)) * 100) / 100)

const isBetween = (value: number | '', highest: number): value is number => typeof value === 'number' && value >= 0 && value <= highest
const chosen = computed(() =>
  isBetween(tokens.value, own.value.endowment) && (!treatment.value!.wholeTokens || Number.isInteger(tokens.value)) ? tokens.value : null)
const expected = computed(() => (isBetween(belief.value, highestBelief.value) ? belief.value : null))
const complete = computed(() => chosen.value !== null && (!treatment.value!.elicitBeliefs || expected.value !== null))

/** What this player earns if the others contribute what they expect. */
const preview = computed(() => {
  if (chosen.value === null || expected.value === null) return null
  const { threshold } = treatment.value!
  const pool = chosen.value + expected.value * (groupSize.value - 1)
  if (!threshold || pool >= threshold.amount) return own.value.endowment - chosen.value + own.value.mpcr * pool
  return threshold.refund ? own.value.endowment : own.value.endowment - chosen.value
})

const submit = () => send('submit-contribution', { contribution: chosen.value, ...(treatment.value!.elicitBeliefs && { belief: expected.value }) })
</script>

<template>
  <div v-if="own && treatment" class="phase">
    <OwnLine />

    <p v-if="state.mine">You put {{ format(state.mine.contribution) }} of your {{ format(own.endowment) }} tokens into the pool. Waiting for the others.</p>

    <template v-else>
      <section class="lines">
        <h2>Your contribution</h2>
        <p>
          You have {{ format(own.endowment) }} tokens. Each token you keep is worth 1 point to you, each token in the pool
          {{ format(own.mpcr) }} points to {{ treatment.heterogeneous ? 'you' : 'every player' }}.
        </p>
        <p v-if="treatment.threshold">
          The pool pays only from {{ format(treatment.threshold.amount) }} tokens; below that, contributions are {{ treatment.threshold.refund ? 'returned' : 'lost' }}.
        </p>
        <label class="field">
          Tokens for the pool
          <input v-model.number="tokens" type="number" min="0" :max="own.endowment" :step="treatment.wholeTokens ? 1 : 'any'" />
        </label>
        <input
          v-model.number="tokens" class="slider" type="range" min="0" :max="own.endowment" :step="treatment.wholeTokens ? 1 : 0.1"
          aria-label="Tokens for the pool"
        />
        <p v-if="chosen !== null">You keep <strong>{{ format(own.endowment - chosen) }}</strong> and put <strong>{{ format(chosen) }}</strong> into the pool.</p>
      </section>

      <label v-if="treatment.elicitBeliefs" class="field">
        How many tokens do you expect the others to contribute on average? (0 to {{ format(highestBelief) }})
        <input v-model.number="belief" type="number" min="0" :max="highestBelief" step="any" />
      </label>
      <p v-if="preview !== null">If the others do so, you earn <strong>{{ format(preview) }}</strong> points this round.</p>

      <div class="actions">
        <button class="primary" :disabled="!complete" @click="submit">Confirm contribution</button>
      </div>
    </template>

    <p v-if="state.refusal" class="refusal" role="alert">{{ state.refusal }}</p>
    <p class="muted">{{ groupSize - state.answered }} of {{ groupSize }} players still deciding</p>
  </div>
</template>

<style scoped src="../../phase.css"></style>
<style scoped>
.slider { width: 100%; max-width: 30rem; min-height: 2.75rem; margin: 0; accent-color: var(--color-accent); }
</style>
