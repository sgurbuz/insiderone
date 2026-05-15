<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRaceStore } from '@/stores/raceStore'
import { useHorsesStore } from '@/stores/horsesStore'
import { formatRaceTime } from '@/lib/format'

const race = useRaceStore()
const horses = useHorsesStore()

const SHIFT_FLASH_MS = 520

const shiftedIds = ref(new Set<number>())
let shiftTimer: number | null = null

const rows = computed(() => {
  const round = race.activeRound
  if (!round) return []
  const finished = round.runners
    .filter((runner) => runner.finished)
    .sort((a, b) => (a.finishTime ?? Infinity) - (b.finishTime ?? Infinity))
  const running = round.runners
    .filter((runner) => !runner.finished)
    .sort((a, b) => b.position - a.position)
  const ordered = [...finished, ...running]
  return ordered.map((runner, index) => {
    const horse = horses.getById(runner.horseId)
    return {
      key: runner.horseId,
      rank: index + 1,
      name: horse?.name ?? `Horse ${runner.horseId}`,
      silk: horse?.silkColor ?? 'var(--ink-broadcast-soft)',
      condition: horse?.conditionScore ?? null,
      finished: runner.finished,
      finishTime: runner.finishTime,
      velocity: runner.velocity,
      progress: round.distance > 0 ? runner.position / round.distance : 0,
    }
  })
})

const visible = computed(() => race.isRunning || race.isPaused || race.isCompleted)

watch(rows, (curr, prev) => {
  if (!prev) return
  const prevRanks = new Map<number, number>()
  for (const row of prev) prevRanks.set(row.key, row.rank)
  const changed = new Set<number>()
  for (const row of curr) {
    const previousRank = prevRanks.get(row.key)
    if (previousRank !== undefined && previousRank !== row.rank && !row.finished) {
      changed.add(row.key)
    }
  }
  if (changed.size === 0) return
  shiftedIds.value = changed
  if (shiftTimer !== null) window.clearTimeout(shiftTimer)
  shiftTimer = window.setTimeout(() => {
    shiftedIds.value = new Set()
    shiftTimer = null
  }, SHIFT_FLASH_MS)
})

onBeforeUnmount(() => {
  if (shiftTimer !== null) {
    window.clearTimeout(shiftTimer)
    shiftTimer = null
  }
})
</script>

<template>
  <article
    class="live-standings"
    aria-label="Live race standings"
  >
    <header class="head">
      <span class="head-label">Live order</span>
    </header>
    <div
      v-if="!visible || rows.length === 0"
      class="empty"
    >
      Standings update once the race starts.
    </div>
    <TransitionGroup
      v-else
      tag="ol"
      name="row"
      class="rows"
    >
      <li
        v-for="row in rows"
        :key="row.key"
        class="row"
        :data-finished="row.finished || undefined"
        :data-medal="row.rank <= 3 ? row.rank : undefined"
        :data-shift="shiftedIds.has(row.key) || undefined"
      >
        <span class="rank numeric">{{ row.rank }}</span>
        <span
          class="silk"
          :style="{ background: row.silk }"
          aria-hidden="true"
        />
        <span class="name">{{ row.name }}</span>
        <span
          v-if="row.condition !== null"
          class="cond numeric"
          :title="`Condition ${row.condition} / 100`"
          :aria-label="`condition ${row.condition} out of 100`"
        >
          C{{ row.condition }}
        </span>
        <span
          v-if="row.finished"
          class="time numeric"
        >
          {{ formatRaceTime(row.finishTime ?? 0) }}
        </span>
        <span
          v-else
          class="speed numeric"
        >{{ row.velocity.toFixed(1) }}</span>
      </li>
    </TransitionGroup>
  </article>
</template>

<style scoped>
.live-standings {
  display: flex;
  flex-direction: column;
  background: var(--stage-glass);
  backdrop-filter: blur(12px);
  border: 1px solid var(--divider);
  border-radius: var(--radius-md);
  overflow: hidden;
  min-block-size: 0;
}

.head {
  padding: var(--space-2) var(--space-4);
  border-block-end: 1px solid var(--divider);
}

.head-label {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--brand);
}

.empty {
  padding: var(--space-3) var(--space-4);
  color: var(--ink-broadcast-soft);
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  letter-spacing: 0.06em;
}

.rows {
  list-style: none;
  margin: 0;
  padding: var(--space-1) var(--space-2);
  display: flex;
  flex-direction: column;
  gap: 2px;
  max-block-size: 360px;
  overflow-y: auto;
  position: relative;
}

.row {
  display: grid;
  grid-template-columns: 22px 12px 1fr auto auto;
  align-items: center;
  gap: var(--space-2);
  padding-inline: var(--space-2);
  padding-block: 6px;
  border-radius: var(--radius-sm);
  background: rgb(0 0 0 / 22%);
  font-size: var(--type-scale-xs);
}

.cond {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--ink-broadcast-soft);
  padding-inline: 4px;
  padding-block: 1px;
  border-radius: var(--radius-sm);
  background: rgb(255 255 255 / 5%);
  border: 1px solid var(--divider);
}

.row[data-medal='1'] {
  background: color-mix(in oklab, var(--brass) 22%, rgb(0 0 0 / 35%));
  border: 1px solid color-mix(in oklab, var(--brass) 50%, transparent);
}

.row[data-medal='2'],
.row[data-medal='3'] {
  background: color-mix(in oklab, var(--ink-broadcast-soft) 12%, rgb(0 0 0 / 30%));
}

.row[data-finished] {
  opacity: 90%;
}

.row[data-shift] {
  animation: shift-flash 520ms var(--ease-out);
}

.rank {
  font-family: var(--font-mono);
  font-weight: 700;
  text-align: end;
  color: var(--ink-broadcast-soft);
}

.row[data-medal='1'] .rank {
  color: var(--brass-strong);
}

.silk {
  inline-size: 12px;
  block-size: 12px;
  border-radius: 50%;
  border: 1px solid var(--divider-strong);
}

.name {
  color: var(--ink-broadcast);
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.speed,
.time {
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  color: var(--ink-broadcast-soft);
}

.speed::after {
  content: ' m/s';
  opacity: 65%;
}

.row[data-finished] .time {
  color: var(--brass);
}

.row-move {
  transition: transform 460ms cubic-bezier(0.34, 1.4, 0.5, 1);
}

.row-enter-active {
  transition:
    opacity var(--dur-base) var(--ease-out),
    transform var(--dur-base) var(--ease-out);
}

.row-leave-active {
  transition:
    opacity var(--dur-base) var(--ease-out),
    transform var(--dur-base) var(--ease-out);
  position: absolute;
  inline-size: calc(100% - var(--space-4));
}

.row-enter-from {
  opacity: 0%;
  transform: translateY(-8px);
}

.row-leave-to {
  opacity: 0%;
  transform: translateX(10px);
}

@keyframes shift-flash {
  0% {
    box-shadow: inset 0 0 0 1px transparent;
    background: rgb(0 0 0 / 22%);
  }

  35% {
    box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--brand) 70%, transparent);
    background: color-mix(in oklab, var(--brand) 18%, rgb(0 0 0 / 22%));
  }

  100% {
    box-shadow: inset 0 0 0 1px transparent;
    background: rgb(0 0 0 / 22%);
  }
}

.row[data-medal='1'][data-shift],
.row[data-medal='2'][data-shift],
.row[data-medal='3'][data-shift] {
  animation: shift-flash-medal 520ms var(--ease-out);
}

@keyframes shift-flash-medal {
  0%,
  100% {
    box-shadow: inset 0 0 0 1px transparent;
  }

  35% {
    box-shadow: inset 0 0 0 1px color-mix(in oklab, var(--brand) 80%, transparent);
  }
}

@media (prefers-reduced-motion: reduce) {
  .row-move,
  .row-enter-active,
  .row-leave-active {
    transition: none;
  }

  .row[data-shift] {
    animation: none;
  }
}
</style>
