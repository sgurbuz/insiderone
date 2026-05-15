<script setup lang="ts">
import { computed } from 'vue'
import { Flag } from 'lucide-vue-next'
import { useRaceStore } from '@/stores/raceStore'
import { useHorsesStore } from '@/stores/horsesStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useCinematicStore } from '@/stores/cinematicStore'
import { RACE_CONFIG } from '@/config/raceConfig'
import { formatDistance, formatRaceTime } from '@/lib/format'
import RaceLane from './RaceLane.vue'
import PreRoundCountdown from '@/features/cinematic/PreRoundCountdown.vue'
import PhotoFinishFlash from '@/features/cinematic/PhotoFinishFlash.vue'

const race = useRaceStore()
const horses = useHorsesStore()
const settings = useSettingsStore()
const cinematic = useCinematicStore()

const laneCount = RACE_CONFIG.horsesPerRound
const reducedMotion = computed(() => settings.effectiveMotion === 'reduce')

const currentRound = computed(() => race.activeRound ?? race.nextRound ?? null)
const courseDistance = computed(() => currentRound.value?.distance ?? 0)

const headline = computed(() => {
  if (race.isCompleted) return 'RACE COMPLETE'
  if (race.activeRound)
    return `ROUND ${race.activeRound.index + 1} · ${formatDistance(race.activeRound.distance)}`
  if (race.nextRound)
    return `ROUND ${race.nextRound.index + 1} · READY · ${formatDistance(race.nextRound.distance)}`
  if (race.hasProgram) return 'READY'
  return 'AWAITING PROGRAM'
})

const elapsedDisplay = computed(() =>
  race.activeRound ? formatRaceTime(race.activeRound.elapsed) : '00:00.00',
)

const stageStatus = computed(() => {
  if (race.isRunning) return 'live'
  if (race.isPaused) return 'paused'
  if (race.isCompleted) return 'final'
  if (race.hasProgram) return 'ready'
  return 'idle'
})

const courseMarkers = computed(() => {
  const distance = courseDistance.value
  if (distance <= 0) return []
  const step = 200
  const markers: Array<{ label: string; percent: number }> = []
  for (let value = step; value < distance; value += step) {
    markers.push({ label: `${value}`, percent: (value / distance) * 100 })
  }
  return markers
})

const showCourseMarkers = computed(() => courseDistance.value > 0)

const lanes = computed(() => {
  const slots = Array.from({ length: laneCount }, (_, index) => index)
  return slots.map((laneIndex) => {
    const active = race.activeRound
    const ready = race.nextRound
    if (active) {
      const runner = active.runners.find((r) => r.laneIndex === laneIndex)
      if (!runner) return emptySlot(laneIndex)
      const horse = horses.getById(runner.horseId)
      const finishPosition = runner.finished
        ? findFinishPosition(active.index, runner.horseId)
        : null
      return {
        laneNumber: laneIndex + 1,
        horseId: runner.horseId,
        horseName: horse?.name ?? `Horse ${runner.horseId}`,
        silkColor: horse?.silkColor ?? 'var(--ink-broadcast-soft)',
        progress: runner.position / active.distance,
        velocity: runner.velocity,
        finished: runner.finished,
        position: finishPosition,
        leader: race.leaderId === runner.horseId,
        gallopPhase: gallopPhaseFor(runner.horseId),
      }
    }
    if (ready) {
      const horseId = ready.horseIds[laneIndex]
      if (typeof horseId !== 'number') return emptySlot(laneIndex)
      const horse = horses.getById(horseId)
      return {
        laneNumber: laneIndex + 1,
        horseId,
        horseName: horse?.name ?? `Horse ${horseId}`,
        silkColor: horse?.silkColor ?? 'var(--ink-broadcast-soft)',
        progress: 0,
        velocity: 0,
        finished: false,
        position: null,
        leader: false,
        gallopPhase: gallopPhaseFor(horseId),
      }
    }
    return emptySlot(laneIndex)
  })
})

function emptySlot(laneIndex: number): {
  laneNumber: number
  horseId: number | null
  horseName: string
  silkColor: string
  progress: number
  velocity: number
  finished: boolean
  position: number | null
  leader: boolean
  gallopPhase: number
} {
  return {
    laneNumber: laneIndex + 1,
    horseId: null,
    horseName: '',
    silkColor: 'transparent',
    progress: 0,
    velocity: 0,
    finished: false,
    position: null,
    leader: false,
    gallopPhase: 0,
  }
}

function findFinishPosition(roundIndex: number, horseId: number): number | null {
  const result = race.results.find((r) => r.roundIndex === roundIndex)
  if (!result) return null
  return result.finishers.find((f) => f.horseId === horseId)?.position ?? null
}

function gallopPhaseFor(horseId: number): number {
  return ((horseId * 113) % 360) / 360
}
</script>

<template>
  <section
    class="stage"
    :data-status="stageStatus"
    :data-pan="cinematic.cameraPanToken"
    aria-labelledby="stage-heading"
    role="region"
  >
    <div
      class="grass"
      aria-hidden="true"
    />
    <div
      class="ambient"
      aria-hidden="true"
    />

    <header class="overlay-head">
      <span
        id="stage-heading"
        class="round-headline"
      >
        <span class="round-text">{{ headline }}</span>
        <span class="status-pill">
          <span
            class="status-dot"
            aria-hidden="true"
          />
          {{ stageStatus }}
        </span>
      </span>
      <div class="elapsed">
        <span class="elapsed-label">Lap Time</span>
        <span class="elapsed-value numeric">{{ elapsedDisplay }}</span>
      </div>
    </header>

    <div
      class="track"
      role="grid"
      :aria-label="`Race track with ${laneCount} lanes`"
    >
      <div
        class="course-overlay"
        aria-hidden="true"
      >
        <template v-if="showCourseMarkers">
          <span
            v-for="marker in courseMarkers"
            :key="marker.label"
            class="distance-marker"
            :style="{ insetInlineStart: `${marker.percent}%` }"
          >
            <span class="distance-rule" />
            <span class="distance-label numeric">{{ marker.label }}m</span>
          </span>
          <span class="distance-start">
            <span class="distance-rule" />
            <span class="distance-label numeric">0m</span>
          </span>
        </template>
      </div>

      <div
        class="stalls"
        aria-hidden="true"
      >
        <span
          v-for="n in laneCount"
          :key="n"
        />
      </div>

      <div class="lane-list">
        <RaceLane
          v-for="lane in lanes"
          :key="lane.laneNumber"
          :lane-number="lane.laneNumber"
          :horse-id="lane.horseId"
          :horse-name="lane.horseName"
          :silk-color="lane.silkColor"
          :progress="lane.progress"
          :velocity="lane.velocity"
          :finished="lane.finished"
          :position="lane.position"
          :leader="lane.leader"
          :reduced-motion="reducedMotion"
          :gallop-phase="lane.gallopPhase"
        />
      </div>

      <div
        class="finish-rail"
        aria-hidden="true"
      >
        <span class="finish-stripes" />
        <span class="finish-label">
          <Flag :size="14" />
          FINISH
        </span>
      </div>
    </div>

    <footer class="overlay-foot">
      <span class="lap-tag">
        {{ currentRound ? `Lap · ${formatDistance(currentRound.distance)}` : 'No active lap' }}
      </span>
      <span class="progress numeric">
        {{ race.completedRoundCount }} /
        {{ race.totalRounds || RACE_CONFIG.roundDistances.length }} rounds
      </span>
    </footer>

    <PreRoundCountdown />
    <PhotoFinishFlash />
  </section>
</template>

<style scoped>
.stage {
  position: relative;
  display: flex;
  flex-direction: column;
  border: 1px solid color-mix(in oklab, var(--brand) 24%, transparent);
  border-radius: var(--radius-xl);
  background:
    radial-gradient(
      ellipse at 0% 0%,
      color-mix(in oklab, var(--brand) 14%, transparent),
      transparent 55%
    ),
    radial-gradient(
      ellipse at 100% 100%,
      color-mix(in oklab, var(--signal) 8%, transparent),
      transparent 55%
    ),
    linear-gradient(180deg, var(--stage-elev), color-mix(in oklab, var(--stage) 92%, #000));
  box-shadow:
    var(--shadow-3),
    inset 0 1px 0 color-mix(in oklab, var(--ink-broadcast) 6%, transparent);
  overflow: hidden;
  isolation: isolate;
  transition: transform var(--dur-base) var(--ease-cinematic);
}

.stage[data-pan] {
  animation: camera-pan 480ms var(--ease-cinematic);
}

@keyframes camera-pan {
  0% {
    transform: translateX(0);
  }

  35% {
    transform: translateX(8px);
  }

  100% {
    transform: translateX(0);
  }
}

.grass {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent 0,
    transparent 8px,
    color-mix(in oklab, var(--turf) 3%, transparent) 8px,
    color-mix(in oklab, var(--turf) 3%, transparent) 9px
  );
  opacity: 50%;
  pointer-events: none;
  z-index: 0;
}

.ambient {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    ellipse at 50% 100%,
    color-mix(in oklab, var(--brand) 12%, transparent),
    transparent 60%
  );
  opacity: 80%;
  pointer-events: none;
  z-index: 0;
  animation: ambient-breathe 6s ease-in-out infinite;
}

.stage[data-status='live'] .ambient {
  background:
    radial-gradient(
      ellipse at 60% 0%,
      color-mix(in oklab, var(--signal) 14%, transparent),
      transparent 55%
    ),
    radial-gradient(
      ellipse at 40% 100%,
      color-mix(in oklab, var(--brand) 14%, transparent),
      transparent 55%
    );
}

@keyframes ambient-breathe {
  0%,
  100% {
    opacity: 60%;
  }

  50% {
    opacity: 100%;
  }
}

.overlay-head {
  position: relative;
  z-index: 3;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: var(--space-4) var(--space-6) var(--space-3);
  background: linear-gradient(180deg, color-mix(in oklab, #000 80%, transparent), transparent);
  border-block-end: 1px solid var(--divider);
}

.round-headline {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding-inline: var(--space-2);
  padding-block: 3px;
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.32em;
  text-transform: uppercase;
  color: var(--ink-broadcast-soft);
  border: 1px solid var(--divider);
  border-radius: var(--radius-sm);
  background: rgb(0 0 0 / 30%);
  inline-size: max-content;
}

.status-dot {
  inline-size: 6px;
  block-size: 6px;
  border-radius: 50%;
  background: var(--ink-broadcast-soft);
}

.stage[data-status='live'] .status-dot {
  background: var(--signal);
  box-shadow: 0 0 6px var(--signal);
  animation: blink 1.4s ease-in-out infinite;
}

.stage[data-status='live'] .status-pill {
  color: var(--signal-strong);
  border-color: color-mix(in oklab, var(--signal) 40%, transparent);
}

.stage[data-status='ready'] .status-dot {
  background: var(--brand);
  box-shadow: var(--glow-brand);
}

.stage[data-status='ready'] .status-pill {
  color: var(--brand-strong);
  border-color: color-mix(in oklab, var(--brand) 40%, transparent);
}

.stage[data-status='final'] .status-dot {
  background: var(--brass);
  box-shadow: var(--glow-brass);
}

.stage[data-status='final'] .status-pill {
  color: var(--brass-strong);
  border-color: color-mix(in oklab, var(--brass) 40%, transparent);
}

.round-text {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 36px;
  letter-spacing: -0.02em;
  color: var(--ink-broadcast);
  line-height: 1;
}

.elapsed {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.elapsed-label {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--ink-broadcast-soft);
}

.elapsed-value {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: 36px;
  color: var(--signal-strong);
  line-height: 1;
  letter-spacing: -0.02em;
  text-shadow: 0 0 12px color-mix(in oklab, var(--signal) 40%, transparent);
}

.track {
  position: relative;
  flex: 1;
  z-index: 2;
}

.course-overlay {
  position: absolute;
  inset-block: 0;
  inset-inline: 40px 50px;
  pointer-events: none;
  z-index: 1;
}

.distance-marker,
.distance-start {
  position: absolute;
  inset-block: 0;
  inline-size: 1px;
}

.distance-start {
  inset-inline-start: 0;
}

.distance-rule {
  position: absolute;
  inset-block: 0;
  inset-inline-start: 0;
  inline-size: 1px;
  background: linear-gradient(
    180deg,
    transparent 0%,
    color-mix(in oklab, var(--brand) 30%, transparent) 20%,
    color-mix(in oklab, var(--brand) 20%, transparent) 80%,
    transparent 100%
  );
}

.distance-label {
  position: absolute;
  inset-block-end: 4px;
  transform: translateX(-50%);
  padding-inline: 4px;
  padding-block: 1px;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--ink-broadcast-soft);
  background: color-mix(in oklab, var(--stage) 80%, transparent);
  border-radius: 2px;
}

.distance-start .distance-label {
  transform: none;
  inset-inline-start: 0;
}

.stalls {
  position: absolute;
  inset-block: 0;
  inset-inline-start: 36px;
  inline-size: 4px;
  display: flex;
  flex-direction: column;
  pointer-events: none;
  z-index: 1;
}

.stalls span {
  flex: 1;
  border-inline-start: 2px solid color-mix(in oklab, var(--brand) 36%, transparent);
  border-block-end: 1px solid color-mix(in oklab, var(--stage) 70%, transparent);
}

.stalls span:last-child {
  border-block-end: 0;
}

.lane-list {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
}

.finish-rail {
  position: absolute;
  inset-block: 0;
  inset-inline-end: 0;
  inline-size: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  z-index: 3;
}

.finish-stripes {
  position: absolute;
  inset-block: 0;
  inset-inline-end: 0;
  inline-size: 14px;
  background: repeating-linear-gradient(0deg, #fff 0 8px, #000 8px 16px);
  border-inline-start: 1px solid #000;
  box-shadow: -2px 0 6px rgb(0 0 0 / 40%);
}

.finish-label {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  inset-inline-end: 18px;
  writing-mode: vertical-rl;
  font-family: var(--font-display);
  font-size: var(--type-scale-sm);
  font-weight: 700;
  letter-spacing: 0.32em;
  color: var(--ink-broadcast);
  text-transform: uppercase;
  text-shadow: 0 0 8px rgb(0 0 0 / 80%);
  z-index: 1;
}

.overlay-foot {
  position: relative;
  z-index: 3;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-inline: var(--space-6);
  padding-block: var(--space-3);
  background: linear-gradient(0deg, rgb(0 0 0 / 60%), transparent);
  border-block-start: 1px solid var(--divider);
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink-broadcast-soft);
}

.lap-tag {
  color: var(--signal-strong);
  font-weight: 700;
  letter-spacing: 0.2em;
}

@keyframes blink {
  0%,
  100% {
    opacity: 100%;
  }

  50% {
    opacity: 40%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stage[data-pan] {
    animation: none;
  }

  .stage[data-status='live'] .status-dot {
    animation: none;
  }

  .ambient {
    animation: none;
  }
}
</style>
