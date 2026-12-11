<script setup lang="ts">
import { currentRound } from '@ibex-tudelft/ibex-std/client'
import { format, own, totalRounds } from './group'

/** balance: shown instead of the balance at the start of the round. */
defineProps<{ balance?: number }>()
</script>

<template>
  <div v-if="own" class="own">
    <p>Round {{ currentRound }} of {{ totalRounds }}</p>
    <p>Balance: <strong>{{ format(balance ?? own.balance) }}</strong> points</p>
  </div>
</template>

<style scoped>
.own {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0.5rem 1.5rem;
}
p { margin: 0; }
</style>
