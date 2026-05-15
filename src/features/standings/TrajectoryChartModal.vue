<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { X } from 'lucide-vue-next'
import PositionDistanceChart from '@/features/telemetry/PositionDistanceChart.vue'
import { formatDistance } from '@/lib/format'
import { useFocusTrap } from '@/lib/focusTrap'
import { useCinematicStore } from '@/stores/cinematicStore'
import { useRaceStore } from '@/stores/raceStore'

const cinematic = useCinematicStore()
const race = useRaceStore()

const dialogRef = ref<HTMLElement | null>(null)

const headingId = 'trajectory-modal-heading'

const result = computed(() => {
  const idx = cinematic.trajectoryRoundIndex
  if (idx === null) return null
  return race.results.find((r) => r.roundIndex === idx) ?? null
})

const visible = computed(() => cinematic.showTrajectoryChart && result.value !== null)

function close(): void {
  cinematic.closeTrajectoryChart()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    close()
  }
}

watch(
  () => visible.value,
  async (open) => {
    if (!open) return
    await nextTick()
    dialogRef.value?.focus()
  },
)

useFocusTrap(dialogRef, visible)
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="visible && result"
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
              <span class="eyebrow">Trajectory</span>
              <h2 :id="headingId">
                Position vs. Time · Round {{ result.roundIndex + 1 }}
              </h2>
              <p class="distance numeric">
                {{ formatDistance(result.distance) }}
              </p>
            </div>
            <button
              type="button"
              class="close-icon"
              aria-label="Close trajectory chart"
              @click="close"
            >
              <X
                :size="18"
                aria-hidden="true"
              />
            </button>
          </header>
          <div class="chart-wrap">
            <PositionDistanceChart
              :round-index="result.roundIndex"
              :distance="result.distance"
              :width="1200"
              :height="540"
            />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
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
  inline-size: min(1280px, calc(100vw - var(--space-12)));
  block-size: calc(100dvh - var(--space-12));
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
  font-size: var(--type-scale-lg);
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

.chart-wrap {
  padding: var(--space-4) var(--space-6) var(--space-6);
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  min-block-size: 0;
  overflow: hidden;
}

.chart-wrap > * {
  inline-size: 100%;
  block-size: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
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
