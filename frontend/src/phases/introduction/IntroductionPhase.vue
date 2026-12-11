<script setup lang="ts">
import { IntroductionPhase as ReadyButton } from '@ibex-tudelft/ibex-std/client'
import Instructions from '../../Instructions.vue'
import OwnLine from '../../OwnLine.vue'
</script>

<template>
  <div class="phase">
    <OwnLine />
    <Instructions />
    <ReadyButton class="ready" />
  </div>
</template>

<style scoped src="../../phase.css"></style>
