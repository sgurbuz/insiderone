<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRaceStore } from '@/stores/raceStore'
import { useHorsesStore } from '@/stores/horsesStore'
import { LineChart } from 'lucide-vue-next'
import Tag from '@/ui/primitives/Tag.vue'
import AppButton from '@/ui/primitives/AppButton.vue'
import { useCinematicStore } from '@/stores/cinematicStore'
import { formatDistance, formatRaceTime } from '@/lib/format'

const race = useRaceStore()
const horses = useHorsesStore()
const cinematic = useCinematicStore()

const selectedIndex = ref<number>(0)

const tabs = computed(() =>
  race.program.map((round) => {
    const completed = race.results.some((r) => r.roundIndex === round.index)
    const active = race.activeRound?.index === round.index
    return {
      index: round.index,
      distance: round.distance,
      state: completed ? 'done' : active ? 'live' : 'pending',
    } as const
  }),
)

watch(
  () => race.activeRound?.index ?? race.completedRoundCount - 1,
  (idx) => {
    if (idx >= 0 && idx < race.program.length) selectedIndex.value = idx
  },
  { immediate: true },
)

watch(
  () => race.program.length,
  (length) => {
    if (length === 0) selectedIndex.value = 0
  },
)

const currentRound = computed(() => race.program[selectedIndex.value] ?? null)

const currentResult = computed(
  () => race.results.find((r) => r.roundIndex === selectedIndex.value) ?? null,
)

const isLive = computed(() => race.activeRound?.index === selectedIndex.value)

const lineupEntries = computed(() => {
  const round = currentRound.value
  if (!round) return []
  return round.horseIds.map((id, lane) => ({
    lane: lane + 1,
    horseId: id,
    name: horses.getById(id)?.name ?? `Horse ${id}`,
    silk: horses.getById(id)?.silkColor ?? 'var(--ink-broadcast-soft)',
  }))
})

const resultRows = computed(() => {
  const result = currentResult.value
  if (!result) return []
  const winnerTime = result.finishers[0]?.finishTime ?? Number.POSITIVE_INFINITY
  return result.finishers.map((entry) => ({
    position: entry.position,
    horseId: entry.horseId,
    silk: horses.getById(entry.horseId)?.silkColor ?? 'var(--ink-broadcast-soft)',
    name: horses.getById(entry.horseId)?.name ?? `Horse ${entry.horseId}`,
    time: entry.finishTime,
    gap: entry.position === 1 ? 0 : entry.finishTime - winnerTime,
  }))
})

function selectRound(index: number): void {
  selectedIndex.value = index
}

function openTrajectory(): void {
  cinematic.openTrajectoryChart(selectedIndex.value)
}
</script>

<template>
  <section
    class="standings"
    aria-labelledby="standings-heading"
  >
    <header class="head">
      <div class="title">
        <h2 id="standings-heading">
          Standings
        </h2>
        <p class="meta numeric">
          {{ race.completedRoundCount }} / {{ race.totalRounds || 6 }} rounds
        </p>
      </div>
      <nav
        v-if="tabs.length"
        class="tabs"
        role="tablist"
        aria-label="Rounds"
      >
        <button
          v-for="tab in tabs"
          :key="tab.index"
          type="button"
          role="tab"
          :aria-selected="tab.index === selectedIndex"
          :data-state="tab.state"
          :data-selected="tab.index === selectedIndex || undefined"
          class="tab"
          @click="selectRound(tab.index)"
        >
          <span class="tab-label">R{{ tab.index + 1 }}</span>
          <span class="tab-distance numeric">{{ (tab.distance / 1000).toFixed(1) }}k</span>
        </button>
      </nav>
    </header>

    <div
      v-if="tabs.length === 0"
      class="empty"
    >
      Generate a program to see standings.
    </div>

    <div
      v-else
      class="body"
    >
      <header class="round-head">
        <span class="round-num numeric">R{{ selectedIndex + 1 }}</span>
        <h3 class="round-title numeric">
          {{ currentRound ? formatDistance(currentRound.distance) : '' }}
        </h3>
        <Tag
          v-if="currentResult"
          tone="track"
        >
          Finished
        </Tag>
        <Tag
          v-else-if="isLive"
          tone="finish"
        >
          Live
        </Tag>
        <Tag
          v-else
          tone="info"
        >
          Up next
        </Tag>
      </header>

      <div
        v-if="currentResult"
        class="result"
      >
        <ol class="result-rows">
          <li
            v-for="row in resultRows"
            :key="row.position"
            class="result-row"
            :data-medal="row.position <= 3 ? row.position : undefined"
          >
            <span class="pos numeric">{{ row.position }}</span>
            <span
              class="silk"
              :style="{ background: row.silk }"
              aria-hidden="true"
            />
            <span class="name">{{ row.name }}</span>
            <span class="time numeric">{{ formatRaceTime(row.time) }}</span>
            <span
              v-if="row.position === 1"
              class="gap leader numeric"
              aria-label="leader"
            >
              Leader
            </span>
            <span
              v-else
              class="gap numeric"
              :aria-label="`gap to winner ${row.gap.toFixed(2)} seconds`"
            >
              +{{ row.gap.toFixed(2) }}s
            </span>
          </li>
        </ol>
        <div class="chart-action">
          <AppButton
            variant="ghost"
            size="sm"
            @click="openTrajectory"
          >
            <template #leading>
              <LineChart
                :size="14"
                aria-hidden="true"
              />
            </template>
            View trajectory chart
          </AppButton>
        </div>
      </div>

      <div
        v-else
        class="lineup"
      >
        <p class="lineup-eyebrow">
          Lineup
        </p>
        <ol class="lineup-rows">
          <li
            v-for="entry in lineupEntries"
            :key="entry.horseId"
            class="lineup-row"
          >
            <span class="lane numeric">{{ entry.lane }}</span>
            <span
              class="silk"
              :style="{ background: entry.silk }"
              aria-hidden="true"
            />
            <span class="name">{{ entry.name }}</span>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.standings {
  display: flex;
  flex-direction: column;
  padding: var(--space-4) var(--space-5);
  background: var(--stage-glass);
  backdrop-filter: blur(14px);
  border: 1px solid var(--divider);
  border-radius: var(--radius-lg);
  min-block-size: 0;
  overflow: hidden;
}

.head {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  margin-block-end: var(--space-3);
  padding-block-end: var(--space-3);
  border-block-end: 1px solid var(--divider);
  flex-shrink: 0;
}

.body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: var(--space-3);
  min-block-size: 0;
  overflow: hidden auto;
  padding-inline-end: var(--space-1);
}

.title {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.title h2 {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-lg);
  letter-spacing: -0.02em;
  color: var(--ink-broadcast);
}

.meta {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-broadcast-soft);
}

.tabs {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: var(--space-1);
}

.tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding-inline: var(--space-2);
  padding-block: 6px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: rgb(0 0 0 / 18%);
  color: var(--ink-broadcast-soft);
  cursor: pointer;
  transition:
    background var(--dur-fast) var(--ease-out),
    border-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.tab:hover {
  border-color: color-mix(in oklab, var(--brand) 50%, transparent);
  color: var(--ink-broadcast);
}

.tab[data-state='done'] {
  color: var(--turf);
}

.tab[data-state='live'] {
  color: var(--signal-strong);
}

.tab[data-selected] {
  background: color-mix(in oklab, var(--brand) 18%, var(--stage-elev));
  border-color: var(--brand);
  color: var(--ink-broadcast);
}

.tab-label {
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: var(--type-scale-xs);
  letter-spacing: 0.1em;
}

.tab-distance {
  font-family: var(--font-mono);
  font-size: 10px;
  letter-spacing: 0.06em;
  color: var(--ink-broadcast-soft);
}

.tab[data-selected] .tab-distance {
  color: var(--ink-broadcast);
}

.empty {
  padding: var(--space-6) var(--space-4);
  color: var(--ink-broadcast-soft);
  font-size: var(--type-scale-sm);
  text-align: center;
  font-family: var(--font-mono);
  letter-spacing: 0.06em;
}

.round-head {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
}

.round-num {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-xl);
  color: var(--brand);
  letter-spacing: -0.02em;
  line-height: 1;
}

.round-title {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-md);
  color: var(--ink-broadcast);
  letter-spacing: -0.01em;
}

.result-rows,
.lineup-rows {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.result-row,
.lineup-row {
  display: grid;
  align-items: center;
  gap: var(--space-3);
  padding-inline: var(--space-3);
  padding-block: 4px;
  background: rgb(0 0 0 / 14%);
  border-radius: var(--radius-sm);
  font-size: var(--type-scale-xs);
}

.result-row {
  grid-template-columns: 24px 14px 1fr auto auto;
}

.lineup-row {
  grid-template-columns: 22px 14px 1fr;
}

.result-row[data-medal='1'] {
  background: color-mix(in oklab, var(--brass) 18%, rgb(0 0 0 / 30%));
}

.result-row[data-medal='2'] {
  background: color-mix(in oklab, var(--ink-broadcast-soft) 12%, rgb(0 0 0 / 30%));
}

.result-row[data-medal='3'] {
  background: color-mix(in oklab, var(--brass-deep) 16%, rgb(0 0 0 / 30%));
}

.pos,
.lane {
  font-family: var(--font-mono);
  color: var(--ink-broadcast-soft);
  font-weight: 700;
  text-align: end;
}

.result-row[data-medal] .pos {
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
}

.time {
  font-family: var(--font-mono);
  color: var(--ink-broadcast-soft);
  font-weight: 600;
}

.gap {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  color: var(--ink-broadcast-soft);
  letter-spacing: 0.04em;
  min-inline-size: 56px;
  text-align: end;
}

.gap.leader {
  color: var(--brass-strong);
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.chart-action {
  display: flex;
  justify-content: flex-start;
  margin-block-start: var(--space-2);
}

.lineup-eyebrow {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--brand);
  margin-block-end: var(--space-1);
}
</style>
