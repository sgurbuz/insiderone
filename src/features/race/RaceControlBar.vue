<script setup lang="ts">
import { computed } from 'vue'
import { Play, Pause, RotateCcw, Sparkles, Users } from 'lucide-vue-next'
import AppButton from '@/ui/primitives/AppButton.vue'
import { useRaceStore } from '@/stores/raceStore'
import { useHorsesStore } from '@/stores/horsesStore'
import { useRaceEngine } from './engine/raceEngine'

const props = defineProps<{ rosterOpen: boolean }>()
const emit = defineEmits<{ toggleRoster: [] }>()

const race = useRaceStore()
const horses = useHorsesStore()
const engine = useRaceEngine()

const rosterCount = computed(() => horses.roster.length)

const startLabel = computed(() => {
  if (race.isRunning) return 'Pause'
  if (race.isPaused) return 'Resume'
  if (race.isCompleted) return 'Finished'
  if (race.hasProgram && race.currentRoundIndex >= 0) {
    return `Start Round ${race.currentRoundIndex + 1}`
  }
  return 'Start'
})

const startDisabled = computed(() => race.isCompleted || !race.hasProgram)

function onGenerate(): void {
  engine.generate()
}

function onStartPause(): void {
  engine.toggleStartPause()
}

function onReset(): void {
  engine.reset()
}

function onRoster(): void {
  emit('toggleRoster')
}
</script>

<template>
  <div
    class="bar"
    role="toolbar"
    aria-label="Race controls"
  >
    <div class="brand">
      <svg
        class="brand-mark"
        viewBox="0 0 32 32"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient
            id="brand-gradient"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop
              offset="0%"
              stop-color="var(--brand-strong)"
            />
            <stop
              offset="100%"
              stop-color="var(--brand-deep)"
            />
          </linearGradient>
        </defs>
        <circle
          cx="16"
          cy="16"
          r="14"
          fill="none"
          stroke="url(#brand-gradient)"
          stroke-width="1.5"
          opacity="0.6"
        />
        <path
          d="M9 22 Q9 11 16 11 Q23 11 23 22 L20 22 Q20 14 16 14 Q12 14 12 22 Z"
          fill="url(#brand-gradient)"
        />
        <circle
          cx="16"
          cy="9"
          r="2.4"
          fill="var(--brand-strong)"
        />
      </svg>
      <div class="brand-text">
        <span class="mark">InsiderOne</span>
        <h1 class="title">
          Horse Racing · Live
        </h1>
      </div>
    </div>

    <div
      class="actions"
      role="group"
      aria-label="Primary actions"
    >
      <AppButton
        variant="ghost"
        size="md"
        :aria-expanded="props.rosterOpen"
        @click="onRoster"
      >
        <template #leading>
          <Users
            :size="16"
            aria-hidden="true"
          />
        </template>
        Roster
        <span
          class="roster-count numeric"
          aria-hidden="true"
        >{{ rosterCount }}</span>
      </AppButton>

      <AppButton
        variant="secondary"
        size="md"
        @click="onGenerate"
      >
        <template #leading>
          <Sparkles
            :size="16"
            aria-hidden="true"
          />
        </template>
        Generate
      </AppButton>

      <AppButton
        variant="finish"
        size="md"
        :disabled="startDisabled"
        :pressed="race.isRunning"
        :aria-keyshortcuts="'Space'"
        @click="onStartPause"
      >
        <template #leading>
          <component
            :is="race.isRunning ? Pause : Play"
            :size="16"
            aria-hidden="true"
          />
        </template>
        {{ startLabel }}
      </AppButton>

      <AppButton
        variant="ghost"
        size="md"
        :disabled="!race.hasProgram"
        @click="onReset"
      >
        <template #leading>
          <RotateCcw
            :size="16"
            aria-hidden="true"
          />
        </template>
        Reset
      </AppButton>
    </div>
  </div>
</template>

<style scoped>
.bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-6);
  background: var(--stage-glass);
  backdrop-filter: blur(18px);
  border: 1px solid var(--divider);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-2);
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  line-height: 1;
}

.brand-mark {
  inline-size: 36px;
  block-size: 36px;
  filter: drop-shadow(0 0 6px color-mix(in oklab, var(--brand) 35%, transparent));
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-inline-size: 0;
}

.mark {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  font-weight: 700;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: var(--brand);
}

.title {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-lg);
  color: var(--ink-broadcast);
  letter-spacing: -0.02em;
}

.actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-wrap: nowrap;
}

.roster-count {
  margin-inline-start: var(--space-1);
  padding-inline: var(--space-2);
  padding-block: 1px;
  border-radius: var(--radius-full);
  background: color-mix(in oklab, var(--brand) 18%, rgb(0 0 0 / 30%));
  color: var(--brand-strong);
  font-size: 10px;
  letter-spacing: 0.08em;
  font-weight: 700;
}

@media (width <= 1100px) {
  .bar {
    flex-wrap: wrap;
  }

  .actions {
    flex-wrap: wrap;
  }
}
</style>
