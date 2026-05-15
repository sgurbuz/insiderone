<script setup lang="ts">
import RaceHorseSprite from './RaceHorseSprite.vue'

const props = defineProps<{
  laneNumber: number
  horseId: number | null
  horseName: string
  silkColor: string
  progress: number
  velocity: number
  finished: boolean
  position: number | null
  leader: boolean
  reducedMotion: boolean
  gallopPhase: number
}>()

defineOptions({ name: 'RaceLane' })

void props
</script>

<template>
  <div
    class="lane"
    role="row"
    :data-finished="finished || undefined"
    :data-leader="leader || undefined"
  >
    <span
      class="lane-marker"
      aria-hidden="true"
    >
      <span class="lane-marker-chip numeric">{{ laneNumber }}</span>
    </span>
    <div
      class="track-area"
      role="cell"
    >
      <RaceHorseSprite
        v-if="horseId !== null"
        :silk-color="silkColor"
        :number="horseId"
        :name="horseName"
        :progress="progress"
        :velocity="velocity"
        :finished="finished"
        :leader="leader"
        :position="position ?? undefined"
        :reduced-motion="reducedMotion"
        :gallop-phase="gallopPhase"
      />
    </div>
  </div>
</template>

<style scoped>
.lane {
  display: grid;
  grid-template-columns: 36px 1fr;
  align-items: stretch;
  block-size: 64px;
  border-block-end: 1px solid color-mix(in oklab, var(--ink-broadcast) 5%, transparent);
  transition: background var(--dur-base) var(--ease-out);
}

.lane:nth-child(even) {
  background: color-mix(in oklab, var(--ink-broadcast) 2%, transparent);
}

.lane:last-child {
  border-block-end: 0;
}

.lane-marker {
  display: grid;
  place-items: center;
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--brand) 18%, transparent),
    color-mix(in oklab, var(--brand) 4%, transparent)
  );
  border-inline-end: 1px solid color-mix(in oklab, var(--brand) 30%, transparent);
}

.lane-marker-chip {
  inline-size: 26px;
  block-size: 26px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: rgb(0 0 0 / 50%);
  border: 1px solid color-mix(in oklab, var(--brand) 60%, transparent);
  color: var(--brand-strong);
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: 11px;
  letter-spacing: 0.02em;
  box-shadow: inset 0 0 0 1px rgb(255 255 255 / 6%);
}

.lane[data-leader] {
  background: color-mix(in oklab, var(--brass) 6%, transparent);
}

.lane[data-leader] .lane-marker-chip {
  border-color: color-mix(in oklab, var(--brass) 70%, transparent);
  color: var(--brass-strong);
  box-shadow: var(--glow-brass);
}

.lane[data-finished] .lane-marker-chip {
  border-color: color-mix(in oklab, var(--turf) 70%, transparent);
  color: var(--turf-strong);
}

.track-area {
  position: relative;
  background: linear-gradient(
    to right,
    color-mix(in oklab, var(--turf) 4%, transparent) 0%,
    transparent 60%
  );
}

.lane[data-finished] .track-area {
  background: linear-gradient(
    to right,
    color-mix(in oklab, var(--turf) 12%, transparent),
    color-mix(in oklab, var(--turf) 3%, transparent)
  );
}
</style>
