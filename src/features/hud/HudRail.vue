<script setup lang="ts">
import LeaderCard from './LeaderCard.vue'
import LiveStandings from './LiveStandings.vue'
import UpNextChip from './UpNextChip.vue'
</script>

<template>
  <aside
    class="hud-rail"
    aria-label="Race telemetry"
  >
    <LeaderCard />
    <LiveStandings />
    <UpNextChip />
  </aside>
</template>

<style scoped>
.hud-rail {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  min-block-size: 0;
}
</style>
