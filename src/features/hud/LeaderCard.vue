<script setup lang="ts">
import { computed } from 'vue'
import { Trophy } from 'lucide-vue-next'
import { useRaceStore } from '@/stores/raceStore'
import { useHorsesStore } from '@/stores/horsesStore'
import { useCinematicStore } from '@/stores/cinematicStore'
import { formatRaceTime } from '@/lib/format'
import { PHYSICS } from '@/config/raceConfig'

const race = useRaceStore()
const horses = useHorsesStore()
const cinematic = useCinematicStore()

const SPEED_MAX = PHYSICS.topSpeedMax * 1.05
const RADIUS = 44
const CIRC = 2 * Math.PI * RADIUS
const ARC_FRACTION = 0.72

const leader = computed(() => {
  if (race.leaderId === null) return null
  return horses.getById(race.leaderId) ?? null
})

const runner = computed(() => {
  if (!race.activeRound || race.leaderId === null) return null
  return race.activeRound.runners.find((r) => r.horseId === race.leaderId) ?? null
})

const standby = computed(() => !runner.value)

const gapDisplay = computed(() => {
  if (race.leaderGap === null) return null
  return race.leaderGap.toFixed(1)
})

const lapDisplay = computed(() => {
  const r = runner.value
  if (r?.finished && r.finishTime !== null) {
    return formatRaceTime(r.finishTime)
  }
  return formatRaceTime(race.activeRound?.elapsed ?? 0)
})

const speed = computed(() => runner.value?.velocity ?? 0)

const speedFraction = computed(() => Math.min(1, Math.max(0, speed.value / SPEED_MAX)))

const speedArcDashOffset = computed(() => {
  const visible = CIRC * ARC_FRACTION
  return CIRC - visible * speedFraction.value
})

const speedBackingDashOffset = computed(() => CIRC - CIRC * ARC_FRACTION)

const staminaFraction = computed(() => {
  const r = runner.value
  const h = leader.value
  if (!r || !h || !race.activeRound) return 1
  const cap = h.staminaMultiplier * race.activeRound.distance
  if (cap <= 0) return 1
  return Math.min(1, Math.max(0, 1 - r.staminaUsed / cap))
})

const staminaPercent = computed(() => `${(staminaFraction.value * 100).toFixed(0)}%`)

const staminaBand = computed(() => {
  if (staminaFraction.value > 0.66) return 'high'
  if (staminaFraction.value > 0.33) return 'mid'
  return 'low'
})
</script>

<template>
  <article
    class="leader-card"
    :data-pulse="cinematic.leaderPulseToken || undefined"
    :data-standby="standby || undefined"
    aria-label="Current leader"
  >
    <header class="head">
      <Trophy
        :size="14"
        aria-hidden="true"
      />
      <span class="head-label">Leader</span>
      <span
        v-if="standby"
        class="standby-tag"
      >Standby</span>
    </header>
    <div
      v-if="leader && runner"
      class="identity"
    >
      <span
        class="silk"
        :style="{ background: leader.silkColor }"
        aria-hidden="true"
      />
      <div class="info">
        <p class="name">
          {{ leader.name }}
        </p>
        <p class="meta">
          <span class="numeric">{{ lapDisplay }}</span>
          <span
            v-if="gapDisplay"
            class="dot"
            aria-hidden="true"
          >·</span>
          <span
            v-if="gapDisplay"
            class="numeric gap"
            :aria-label="`gap to second ${gapDisplay} metres`"
          >
            +{{ gapDisplay }}m
          </span>
        </p>
      </div>
    </div>
    <div
      v-else
      class="empty"
    >
      Awaiting race start
    </div>
    <div
      v-if="leader"
      class="telemetry"
    >
      <div
        class="dial"
        role="img"
        :aria-label="`Leader speed ${speed.toFixed(1)} metres per second of ${SPEED_MAX.toFixed(0)}`"
      >
        <svg viewBox="0 0 120 120">
          <circle
            class="dial-backing"
            cx="60"
            cy="60"
            :r="RADIUS"
            :stroke-dasharray="CIRC"
            :stroke-dashoffset="speedBackingDashOffset"
            transform="rotate(126 60 60)"
          />
          <circle
            class="dial-arc"
            cx="60"
            cy="60"
            :r="RADIUS"
            :stroke-dasharray="CIRC"
            :stroke-dashoffset="speedArcDashOffset"
            transform="rotate(126 60 60)"
          />
        </svg>
        <div class="dial-readout">
          <template v-if="standby">
            <span class="dial-value-standby">—</span>
            <span class="dial-unit">m/s</span>
          </template>
          <template v-else>
            <span class="dial-value numeric">{{ speed.toFixed(1) }}</span>
            <span class="dial-unit">m/s</span>
          </template>
        </div>
      </div>
      <div class="stamina">
        <p class="stamina-label">
          <span>Stamina</span>
          <span
            class="stamina-value numeric"
            :data-band="staminaBand"
          >{{ staminaPercent }}</span>
        </p>
        <div
          class="stamina-track"
          role="meter"
          :aria-valuemin="0"
          :aria-valuemax="100"
          :aria-valuenow="Math.round(staminaFraction * 100)"
          aria-label="Leader stamina"
        >
          <div
            class="stamina-fill"
            :data-band="staminaBand"
            :style="{ transform: `scaleX(${staminaFraction})` }"
          />
          <span
            class="stamina-tick"
            data-mark="33"
          />
          <span
            class="stamina-tick"
            data-mark="66"
          />
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.leader-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  background: var(--stage-glass);
  backdrop-filter: blur(12px);
  border: 1px solid color-mix(in oklab, var(--brass) 35%, transparent);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-2);
  overflow: hidden;
}

.leader-card::before {
  content: '';
  position: absolute;
  inset-block: 0;
  inset-inline-start: 0;
  inline-size: 3px;
  background: linear-gradient(180deg, var(--brass), var(--brass-deep));
  box-shadow: var(--glow-brass);
}

.head {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  color: var(--brass);
}

.head-label {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.standby-tag {
  margin-inline-start: auto;
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  padding-inline: var(--space-2);
  padding-block: 2px;
  border-radius: var(--radius-sm);
  background: rgb(0 0 0 / 30%);
  color: var(--ink-broadcast-soft);
  border: 1px solid var(--divider);
}

.identity {
  display: grid;
  grid-template-columns: 28px 1fr;
  align-items: center;
  gap: var(--space-3);
}

.silk {
  inline-size: 24px;
  block-size: 24px;
  border-radius: 50%;
  border: 2px solid var(--ink-broadcast);
  box-shadow: 0 2px 6px rgb(0 0 0 / 50%);
}

.info {
  min-inline-size: 0;
}

.name {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-md);
  color: var(--ink-broadcast);
  letter-spacing: -0.01em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.meta {
  display: inline-flex;
  align-items: baseline;
  gap: var(--space-1);
  font-size: var(--type-scale-xs);
  color: var(--ink-broadcast-soft);
  font-variant-numeric: tabular-nums;
}

.dot {
  opacity: 50%;
}

.gap {
  color: var(--brass-strong);
  font-weight: 700;
  letter-spacing: 0.04em;
}

.empty {
  font-size: var(--type-scale-sm);
  color: var(--ink-broadcast-soft);
  font-family: var(--font-mono);
  letter-spacing: 0.06em;
}

.telemetry {
  display: grid;
  grid-template-columns: 120px 1fr;
  align-items: center;
  gap: var(--space-3);
  padding-block-start: var(--space-2);
  border-block-start: 1px solid var(--divider);
}

.dial {
  position: relative;
  inline-size: 120px;
  block-size: 120px;
}

.dial svg {
  inline-size: 100%;
  block-size: 100%;
}

.dial-backing {
  fill: none;
  stroke: var(--stage-rail-strong);
  stroke-width: 7;
  stroke-linecap: round;
}

.dial-arc {
  fill: none;
  stroke: var(--brand);
  stroke-width: 7;
  stroke-linecap: round;
  filter: drop-shadow(0 0 6px color-mix(in oklab, var(--brand) 60%, transparent));
  transition: stroke-dashoffset var(--dur-fast) linear;
}

.leader-card[data-standby] .dial-arc {
  opacity: 25%;
}

.dial-readout {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
}

.dial-value {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-xl);
  line-height: 1;
  color: var(--ink-broadcast);
  letter-spacing: -0.02em;
}

.dial-value-standby {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-xl);
  line-height: 1;
  color: var(--ink-broadcast-soft);
  letter-spacing: -0.02em;
}

.dial-unit {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  letter-spacing: 0.18em;
  color: var(--ink-broadcast-soft);
  text-transform: uppercase;
}

.stamina {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.stamina-label {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  font-size: var(--type-scale-xs);
  font-family: var(--font-mono);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--ink-broadcast-soft);
}

.stamina-value {
  font-family: var(--font-mono);
  font-weight: 700;
  font-size: var(--type-scale-base);
  color: var(--ink-broadcast);
  letter-spacing: 0.02em;
}

.stamina-value[data-band='mid'] {
  color: var(--amber);
}

.stamina-value[data-band='low'] {
  color: var(--signal-strong);
}

.stamina-track {
  position: relative;
  block-size: 10px;
  border-radius: var(--radius-full);
  background: var(--stage-rail);
  border: 1px solid var(--divider);
  overflow: hidden;
}

.stamina-fill {
  position: absolute;
  inset-block: 0;
  inset-inline: 0;
  transform-origin: left center;
  background: linear-gradient(90deg, var(--turf), var(--turf-strong));
  transition:
    transform var(--dur-base) var(--ease-out),
    background var(--dur-base) var(--ease-out);
  will-change: transform;
}

.stamina-fill[data-band='mid'] {
  background: linear-gradient(90deg, var(--amber), var(--brass-strong));
}

.stamina-fill[data-band='low'] {
  background: linear-gradient(90deg, var(--signal-deep), var(--signal));
}

.stamina-tick {
  position: absolute;
  inset-block: 0;
  inline-size: 1px;
  background: rgb(255 255 255 / 12%);
}

.stamina-tick[data-mark='33'] {
  inset-inline-start: 33%;
}

.stamina-tick[data-mark='66'] {
  inset-inline-start: 66%;
}

.leader-card[data-pulse] {
  animation: leader-flash 600ms var(--ease-cinematic);
}

@keyframes leader-flash {
  0% {
    box-shadow:
      var(--shadow-2),
      0 0 0 transparent;
  }

  50% {
    box-shadow:
      var(--shadow-2),
      0 0 0 4px color-mix(in oklab, var(--brass) 50%, transparent),
      var(--glow-brass);
  }

  100% {
    box-shadow:
      var(--shadow-2),
      0 0 0 transparent;
  }
}

@media (prefers-reduced-motion: reduce) {
  .leader-card[data-pulse] {
    animation: none;
  }
}
</style>
