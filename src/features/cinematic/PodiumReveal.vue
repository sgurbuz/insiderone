<script setup lang="ts">
import { computed } from 'vue'
import { useCinematicStore } from '@/stores/cinematicStore'
import { useRaceStore } from '@/stores/raceStore'
import { useHorsesStore } from '@/stores/horsesStore'
import { formatRaceTime, formatOrdinal } from '@/lib/format'

const cinematic = useCinematicStore()
const race = useRaceStore()
const horses = useHorsesStore()

const featureRound = computed(() => {
  if (race.results.length === 0) return null
  return race.results[race.results.length - 1] ?? null
})

const podium = computed(() => {
  const round = featureRound.value
  if (!round) return []
  return round.finishers.slice(0, 3).map((entry) => ({
    position: entry.position,
    horseId: entry.horseId,
    name: horses.getById(entry.horseId)?.name ?? `Horse ${entry.horseId}`,
    silk: horses.getById(entry.horseId)?.silkColor ?? 'var(--ink-muted)',
    time: entry.finishTime,
    ordinal: formatOrdinal(entry.position),
  }))
})

const orderedPodium = computed(() => {
  const entries = podium.value
  if (entries.length === 0) return []
  const second = entries.find((e) => e.position === 2)
  const first = entries.find((e) => e.position === 1)
  const third = entries.find((e) => e.position === 3)
  return [second, first, third].filter((entry): entry is (typeof entries)[number] => Boolean(entry))
})

function dismiss(): void {
  cinematic.showPodium = false
}
</script>

<template>
  <Transition name="lift">
    <div
      v-if="cinematic.showPodium && podium.length > 0"
      class="podium"
      role="dialog"
      aria-modal="false"
      aria-label="Race podium"
    >
      <div class="paper">
        <header class="masthead">
          <span class="kicker">Final Stand</span>
          <h2>Race Podium</h2>
          <span class="brand-mark">InsiderOne</span>
        </header>

        <ol class="steps">
          <li
            v-for="entry in orderedPodium"
            :key="entry.horseId"
            class="step"
            :data-place="entry.position"
          >
            <div class="caption">
              <h3>{{ entry.name }}</h3>
              <p class="numeric">
                {{ formatRaceTime(entry.time) }}
              </p>
            </div>
            <div class="block">
              <span
                class="silk"
                :style="{ background: entry.silk }"
                aria-hidden="true"
              />
              <span class="rank">{{ entry.ordinal }}</span>
            </div>
          </li>
        </ol>

        <footer class="foot">
          <button
            type="button"
            class="dismiss"
            @click="dismiss"
          >
            Close
          </button>
          <span class="seal">Pressed at the paddock · Hand-stamped</span>
        </footer>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.podium {
  position: fixed;
  inset: 0;
  display: grid;
  place-items: center;
  padding: var(--space-8);
  background: rgb(0 0 0 / 78%);
  backdrop-filter: blur(10px);
  z-index: var(--z-cinematic);
}

.paper {
  position: relative;
  inline-size: min(720px, 100%);
  padding: var(--space-8) var(--space-8) var(--space-6);
  background:
    radial-gradient(
      ellipse at top,
      color-mix(in oklab, var(--brass) 8%, var(--stage-elev)) 0%,
      var(--stage-elev) 70%
    ),
    var(--stage-elev);
  border: 1px solid color-mix(in oklab, var(--brass) 50%, transparent);
  border-radius: var(--radius-lg);
  box-shadow:
    0 30px 80px rgb(0 0 0 / 60%),
    inset 0 1px 0 color-mix(in oklab, var(--brass) 40%, transparent),
    var(--glow-brass);
}

.paper::before {
  content: '';
  position: absolute;
  inset: 8px;
  border: 1px dashed color-mix(in oklab, var(--brass) 35%, transparent);
  border-radius: var(--radius-md);
  pointer-events: none;
}

.masthead {
  text-align: center;
  margin-block-end: var(--space-6);
}

.kicker {
  display: inline-block;
  margin-block-end: var(--space-1);
  font-size: var(--type-scale-xs);
  font-weight: 700;
  letter-spacing: 0.4em;
  text-transform: uppercase;
  color: var(--brass);
}

.masthead h2 {
  font-family: var(--font-editorial);
  font-weight: 900;
  font-size: var(--type-scale-2xl);
  line-height: 1;
  letter-spacing: -0.02em;
  color: var(--ink-broadcast);
}

.brand-mark {
  display: inline-block;
  margin-block-start: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  letter-spacing: 0.32em;
  color: var(--ink-broadcast-soft);
  text-transform: uppercase;
}

.steps {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-4);
  align-items: end;
  margin-block-end: var(--space-6);
  list-style: none;
  padding: 0;
}

.step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}

.block {
  inline-size: 100%;
  padding: var(--space-4) var(--space-2);
  background: var(--stage-rail);
  border: 1px solid var(--divider-strong);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
}

.step[data-place='1'] .block {
  block-size: 168px;
  justify-content: flex-end;
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--brass) 20%, var(--stage-rail)),
    var(--stage-rail)
  );
  border-color: color-mix(in oklab, var(--brass) 60%, transparent);
  box-shadow: var(--glow-brass);
}

.step[data-place='2'] .block {
  block-size: 132px;
  justify-content: flex-end;
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--ink-broadcast-soft) 18%, var(--stage-rail)),
    var(--stage-rail)
  );
}

.step[data-place='3'] .block {
  block-size: 108px;
  justify-content: flex-end;
  background: linear-gradient(
    180deg,
    color-mix(in oklab, var(--brass-deep) 22%, var(--stage-rail)),
    var(--stage-rail)
  );
}

.silk {
  inline-size: 28px;
  block-size: 28px;
  border-radius: 50%;
  border: 2px solid var(--ink-broadcast);
  box-shadow: 0 2px 6px rgb(0 0 0 / 50%);
}

.rank {
  font-family: var(--font-editorial);
  font-weight: 900;
  font-size: var(--type-scale-xl);
  color: var(--ink-broadcast);
  line-height: 1;
}

.step[data-place='1'] .rank {
  color: var(--brass-strong);
  text-shadow: 0 0 12px color-mix(in oklab, var(--brass) 60%, transparent);
}

.caption {
  text-align: center;
}

.caption h3 {
  font-family: var(--font-editorial);
  font-weight: 700;
  font-size: var(--type-scale-md);
  letter-spacing: -0.01em;
  color: var(--ink-broadcast);
}

.caption p {
  margin-block-start: 2px;
  font-family: var(--font-mono);
  font-weight: 500;
  font-size: var(--type-scale-xs);
  letter-spacing: 0.04em;
  color: var(--ink-broadcast-soft);
}

.foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-block-start: var(--space-4);
  padding-block-start: var(--space-3);
  border-block-start: 1px solid color-mix(in oklab, var(--brass) 30%, transparent);
}

.seal {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--ink-broadcast-soft);
}

.dismiss {
  background: transparent;
  border: 1px solid color-mix(in oklab, var(--brass) 60%, transparent);
  border-radius: var(--radius-md);
  color: var(--brass-strong);
  font-family: var(--font-mono);
  font-weight: 500;
  font-size: var(--type-scale-xs);
  padding: var(--space-2) var(--space-4);
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    background var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.dismiss:hover {
  background: color-mix(in oklab, var(--brass) 18%, transparent);
  color: var(--brass-strong);
}

.lift-enter-active {
  animation: lift 700ms var(--ease-cinematic);
}

.lift-leave-active {
  animation: drop 380ms var(--ease-in) forwards;
}

@keyframes lift {
  0% {
    opacity: 0%;
    transform: translateY(24px) scale(0.94);
  }

  60% {
    opacity: 100%;
    transform: translateY(-6px) scale(1.02);
  }

  100% {
    opacity: 100%;
    transform: translateY(0) scale(1);
  }
}

@keyframes drop {
  0% {
    opacity: 100%;
    transform: translateY(0) scale(1);
  }

  100% {
    opacity: 0%;
    transform: translateY(20px) scale(0.96);
  }
}

@media (prefers-reduced-motion: reduce) {
  .lift-enter-active,
  .lift-leave-active {
    animation: none;
  }
}
</style>
