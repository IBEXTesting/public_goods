<script setup lang="ts">
import { format, groupSize, own, pointName, totalRounds, treatment } from './group'
</script>

<template>
  <section v-if="treatment && own" class="lines">
    <h2>Instructions</h2>
    <p>You are in a group of {{ groupSize }} players. The game has {{ totalRounds }} {{ totalRounds === 1 ? 'round' : 'rounds' }}.</p>
    <p>
      In every round you receive <strong>{{ format(own.endowment) }} tokens</strong> and decide how many to put into a public pool.
      Each token you keep is worth 1 point to you.
    </p>
    <p v-if="treatment.heterogeneous">
      Each token in the pool, whoever put it there, is worth <strong>{{ format(own.mpcr) }} points</strong> to you. Endowments and returns differ between players:
    </p>
    <p v-else>Each token in the pool, whoever put it there, is worth <strong>{{ format(own.mpcr) }} points</strong> to every player.</p>
    <div v-if="treatment.heterogeneous" class="scroll">
      <table>
        <thead>
          <tr>
            <th v-if="treatment.revealIds">Player</th>
            <th class="number">Tokens per round</th>
            <th class="number">Points per token in the pool</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(member, i) in treatment.heterogeneous" :key="i">
            <td v-if="treatment.revealIds">{{ i + 1 }}</td>
            <td class="number">{{ format(member.endowment) }}</td>
            <td class="number">{{ format(member.mpcr) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-if="treatment.threshold">
      The pool pays only if it holds at least {{ format(treatment.threshold.amount) }} tokens. Otherwise
      {{ treatment.threshold.refund ? 'the contributions are returned' : 'the contributions are lost' }}.
    </p>
    <p v-if="treatment.elicitBeliefs">You also state how many tokens you expect the others to contribute on average.</p>
    <p>All players decide at the same time. Afterwards you see the others' contributions {{ treatment.revealIds ? 'with' : 'without' }} their player numbers.</p>
    <p v-if="treatment.sanctions">
      You may then assign up to {{ treatment.sanctions.budget }} {{ pointName }} to the other players. Each one costs you
      {{ format(treatment.sanctions.cost) }} and {{ treatment.sanctions.effect < 0 ? 'takes' : 'adds' }} {{ format(Math.abs(treatment.sanctions.effect)) }}
      {{ treatment.sanctions.effect < 0 ? 'from' : 'to' }} the recipient's points.
    </p>
  </section>
</template>

<style scoped src="./phase.css"></style>
