<script setup lang="ts">
import { computed } from 'vue'
import { ChevronRight } from 'lucide-vue-next'
import { useRaceStore } from '@/stores/raceStore'
import { useHorsesStore } from '@/stores/horsesStore'
import { formatDistance, initialsFor } from '@/lib/format'
import { mostReadableInk } from '@/lib/color'

const race = useRaceStore()
const horses = useHorsesStore()

const upcoming = computed(() => {
  if (race.isCompleted) return null
  const active = race.activeRound
  if (!active) return race.nextRound ?? null
  const upcomingIndex = active.index + 1
  if (upcomingIndex >= race.program.length) return null
  return race.program[upcomingIndex] ?? null
})

const entrants = computed(() => {
  const round = upcoming.value
  if (!round) return []
  return round.horseIds
    .map((id) => {
      const horse = horses.getById(id)
      if (!horse) return null
      return {
        id: horse.id,
        name: horse.name,
        color: horse.silkColor,
        initials: initialsFor(horse.name),
        ink: mostReadableInk(horse.silkColor),
      }
    })
    .filter(<T,>(value: T | null): value is T => value !== null)
})
</script>

<template>
  <article
    v-if="upcoming"
    class="chip"
    aria-label="Up next"
  >
    <header class="head">
      <span class="head-label">Up Next</span>
      <ChevronRight
        :size="14"
        aria-hidden="true"
      />
    </header>
    <div class="body">
      <p class="round">
        <span class="round-number numeric">R{{ upcoming.index + 1 }}</span>
        <span class="distance numeric">{{ formatDistance(upcoming.distance) }}</span>
      </p>
      <ul
        class="avatars"
        aria-label="Horses queued for the upcoming round"
      >
        <li
          v-for="(entrant, index) in entrants"
          :key="entrant.id"
          class="avatar"
          :style="{
            background: entrant.color,
            color: entrant.ink,
            zIndex: entrants.length - index,
          }"
          :title="entrant.name"
          :aria-label="entrant.name"
          tabindex="0"
        >
          <span aria-hidden="true">{{ entrant.initials }}</span>
        </li>
      </ul>
    </div>
  </article>
</template>

<style scoped>
.chip {
  display: flex;
  flex-direction: column;
  padding: var(--space-3) var(--space-4);
  background: var(--stage-glass);
  backdrop-filter: blur(12px);
  border: 1px solid var(--divider);
  border-radius: var(--radius-md);
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-block-end: var(--space-2);
  color: var(--secondary-strong);
}

.head-label {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.round {
  display: flex;
  align-items: baseline;
  gap: var(--space-2);
}

.round-number {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-xl);
  color: var(--ink-broadcast);
  letter-spacing: -0.02em;
  line-height: 1;
}

.distance {
  font-family: var(--font-mono);
  font-size: var(--type-scale-md);
  color: var(--ink-broadcast-soft);
  letter-spacing: 0.04em;
}

.avatars {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  padding-inline-start: 6px;
}

.avatar {
  inline-size: 28px;
  block-size: 28px;
  border-radius: 50%;
  border: 2px solid var(--stage);
  margin-inline-start: -10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.02em;
  cursor: default;
  box-shadow: 0 1px 3px rgb(0 0 0 / 45%);
  transition:
    transform var(--dur-fast) var(--ease-out),
    box-shadow var(--dur-fast) var(--ease-out),
    z-index 0s;
}

.avatar:hover,
.avatar:focus-visible {
  transform: translateY(-3px) scale(1.08);
  z-index: 99;
  box-shadow: 0 4px 10px rgb(0 0 0 / 55%);
  outline: 2px solid var(--brand);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  .avatar {
    transition: none;
  }

  .avatar:hover,
  .avatar:focus-visible {
    transform: none;
  }
}
</style>
