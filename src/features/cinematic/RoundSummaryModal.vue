<script setup lang="ts">
import { computed, nextTick, ref, toRef, watch } from 'vue'
import { ChevronRight, X } from 'lucide-vue-next'
import { useCinematicStore } from '@/stores/cinematicStore'
import { useRaceStore } from '@/stores/raceStore'
import { useHorsesStore } from '@/stores/horsesStore'
import { useRaceEngine } from '@/features/race/engine/raceEngine'
import { formatDistance, formatRaceTime } from '@/lib/format'
import { useFocusTrap } from '@/lib/focusTrap'
import AppButton from '@/ui/primitives/AppButton.vue'

const cinematic = useCinematicStore()
const race = useRaceStore()
const horses = useHorsesStore()
const engine = useRaceEngine()

const dialogRef = ref<HTMLElement | null>(null)

const summary = computed(() => {
  const idx = cinematic.roundSummaryIndex
  if (idx === null) return null
  return race.results.find((r) => r.roundIndex === idx) ?? null
})

const rows = computed(() => {
  const result = summary.value
  if (!result) return []
  const winnerTime = result.finishers[0]?.finishTime ?? Number.POSITIVE_INFINITY
  return result.finishers.map((entry) => {
    const horse = horses.getById(entry.horseId)
    return {
      position: entry.position,
      horseId: entry.horseId,
      name: horse?.name ?? `Horse ${entry.horseId}`,
      silk: horse?.silkColor ?? 'var(--ink-broadcast-soft)',
      condition: horse?.conditionScore ?? null,
      time: entry.finishTime,
      gap: entry.position === 1 ? 0 : entry.finishTime - winnerTime,
    }
  })
})

const hasNextRound = computed(() => {
  const idx = cinematic.roundSummaryIndex
  if (idx === null) return false
  return idx + 1 < race.program.length
})

const nextRoundNumber = computed(() => {
  const idx = cinematic.roundSummaryIndex
  if (idx === null) return null
  return idx + 2
})

const headingId = 'round-summary-heading'

function close(): void {
  cinematic.closeRoundSummary()
}

function continueNext(): void {
  engine.continueToNextRound()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  }
}

watch(
  () => cinematic.showRoundSummary,
  async (visible) => {
    if (!visible) return
    await nextTick()
    dialogRef.value?.focus()
  },
)

useFocusTrap(dialogRef, toRef(cinematic, 'showRoundSummary'))
</script>

<template>
  <Transition name="modal">
    <div
      v-if="cinematic.showRoundSummary && summary"
      ref="dialogRef"
      class="modal"
      role="dialog"
      aria-modal="true"
      :aria-labelledby="headingId"
      tabindex="-1"
      @keydown="onKeydown"
    >
      <div
        class="scrim"
        aria-hidden="true"
        @click="close"
      />
      <div class="panel">
        <header class="head">
          <div class="head-text">
            <span class="eyebrow">Round Recap</span>
            <h2 :id="headingId">
              Round {{ summary.roundIndex + 1 }} Rankings
            </h2>
            <p class="distance numeric">
              {{ formatDistance(summary.distance) }}
            </p>
          </div>
          <button
            type="button"
            class="close-icon"
            aria-label="Close round summary"
            @click="close"
          >
            <X
              :size="18"
              aria-hidden="true"
            />
          </button>
        </header>

        <ol
          class="rows"
          aria-label="Final order"
        >
          <li
            v-for="row in rows"
            :key="row.horseId"
            class="row"
            :data-medal="row.position <= 3 ? row.position : undefined"
          >
            <span class="pos numeric">{{ row.position }}</span>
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

        <footer class="foot">
          <AppButton
            variant="ghost"
            size="md"
            @click="close"
          >
            Close
          </AppButton>
          <AppButton
            v-if="hasNextRound"
            variant="finish"
            size="md"
            @click="continueNext"
          >
            Start Round {{ nextRoundNumber }}
            <template #trailing>
              <ChevronRight
                :size="16"
                aria-hidden="true"
              />
            </template>
          </AppButton>
        </footer>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  padding: var(--space-6);
  z-index: var(--z-modal);
  outline: none;
}

.scrim {
  position: absolute;
  inset: 0;
  background: rgb(0 0 0 / 70%);
  backdrop-filter: blur(8px);
}

.panel {
  position: relative;
  inline-size: min(560px, 100%);
  max-block-size: calc(100dvh - var(--space-12));
  display: flex;
  flex-direction: column;
  background: var(--stage-elev);
  border: 1px solid color-mix(in oklab, var(--brand) 35%, var(--divider));
  border-radius: var(--radius-lg);
  box-shadow:
    0 30px 80px rgb(0 0 0 / 60%),
    inset 0 1px 0 color-mix(in oklab, var(--brand) 20%, transparent);
  overflow: hidden;
}

.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-3);
  padding: var(--space-5) var(--space-6) var(--space-4);
  border-block-end: 1px solid var(--divider);
}

.head-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-inline-size: 0;
}

.eyebrow {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  font-weight: 700;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: var(--brand);
}

.head-text h2 {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-xl);
  letter-spacing: -0.02em;
  color: var(--ink-broadcast);
}

.distance {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  letter-spacing: 0.12em;
  color: var(--ink-broadcast-soft);
  text-transform: uppercase;
}

.close-icon {
  inline-size: 32px;
  block-size: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  border: 1px solid var(--divider);
  border-radius: var(--radius-sm);
  color: var(--ink-broadcast-soft);
  cursor: pointer;
  transition:
    background var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out),
    border-color var(--dur-fast) var(--ease-out);
}

.close-icon:hover,
.close-icon:focus-visible {
  color: var(--ink-broadcast);
  border-color: var(--brand);
  background: color-mix(in oklab, var(--brand) 14%, transparent);
}

.rows {
  list-style: none;
  margin: 0;
  padding: var(--space-3) var(--space-4);
  display: flex;
  flex-direction: column;
  gap: 4px;
  overflow-y: auto;
  flex: 1;
  min-block-size: 0;
}

.row {
  display: grid;
  grid-template-columns: 28px 14px 1fr auto auto auto;
  align-items: center;
  gap: var(--space-3);
  padding-inline: var(--space-3);
  padding-block: 8px;
  background: rgb(0 0 0 / 18%);
  border-radius: var(--radius-sm);
  font-size: var(--type-scale-sm);
}

.cond {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--ink-broadcast-soft);
  padding-inline: 6px;
  padding-block: 2px;
  border-radius: var(--radius-sm);
  background: rgb(255 255 255 / 5%);
  border: 1px solid var(--divider);
}

.row[data-medal='1'] {
  background: color-mix(in oklab, var(--brass) 22%, rgb(0 0 0 / 30%));
  border: 1px solid color-mix(in oklab, var(--brass) 50%, transparent);
}

.row[data-medal='2'],
.row[data-medal='3'] {
  background: color-mix(in oklab, var(--ink-broadcast-soft) 12%, rgb(0 0 0 / 28%));
}

.pos {
  font-family: var(--font-mono);
  font-weight: 700;
  color: var(--ink-broadcast-soft);
  text-align: end;
}

.row[data-medal='1'] .pos {
  color: var(--brass-strong);
}

.silk {
  inline-size: 14px;
  block-size: 14px;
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

.time {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  color: var(--ink-broadcast-soft);
  letter-spacing: 0.04em;
}

.row[data-medal='1'] .time {
  color: var(--brass);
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
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-5) var(--space-5);
  border-block-start: 1px solid var(--divider);
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity var(--dur-base) var(--ease-out);
}

.modal-enter-active .panel,
.modal-leave-active .panel {
  transition: transform var(--dur-base) var(--ease-cinematic);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0%;
}

.modal-enter-from .panel,
.modal-leave-to .panel {
  transform: translateY(12px) scale(0.97);
}

@media (prefers-reduced-motion: reduce) {
  .modal-enter-active,
  .modal-leave-active,
  .modal-enter-active .panel,
  .modal-leave-active .panel {
    transition: none;
  }
}
</style>
