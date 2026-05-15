<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Radio } from 'lucide-vue-next'
import { useAnnouncerStore } from '@/stores/announcerStore'
import { useRaceStore } from '@/stores/raceStore'
import { useHorsesStore } from '@/stores/horsesStore'

const MAX_ENTRIES = 8
const PIXELS_PER_SECOND = 70
const MIN_DURATION_S = 18

const announcer = useAnnouncerStore()
const race = useRaceStore()
const horses = useHorsesStore()

const entries = ref<string[]>([])

watch(
  () => announcer.tick,
  () => {
    const message = announcer.message
    if (!message) return
    const next = [...entries.value, message]
    if (next.length > MAX_ENTRIES) next.splice(0, next.length - MAX_ENTRIES)
    entries.value = next
  },
)

const liveLeader = computed(() => {
  if (race.leaderId === null) return null
  return horses.getById(race.leaderId)?.name ?? null
})

const livePulse = computed(() => {
  if (!race.activeRound) return ''
  const leader = liveLeader.value
  if (!leader) return `Round ${race.activeRound.index + 1} · ${race.activeRound.distance}m`
  const gap = race.leaderGap !== null ? `${race.leaderGap.toFixed(1)}m clear` : 'tight pack'
  return `Round ${race.activeRound.index + 1} · ${leader} leads · ${gap}`
})

const ticker = computed(() => {
  const items: string[] = [...entries.value]
  if (livePulse.value) items.push(livePulse.value)
  if (items.length === 0) items.push('Awaiting program · Press Generate to assemble the card')
  return items
})

const status = computed(() => {
  if (race.isRunning) return 'live'
  if (race.isPaused) return 'paused'
  if (race.isCompleted) return 'final'
  if (race.hasProgram) return 'ready'
  return 'idle'
})

const trackRef = ref<HTMLElement | null>(null)
const durationSeconds = ref<number>(MIN_DURATION_S)

let resizeObserver: ResizeObserver | null = null

function recalcDuration(): void {
  const el = trackRef.value
  if (!el) return
  const halfWidth = el.scrollWidth / 2
  if (halfWidth <= 0) return
  const seconds = halfWidth / PIXELS_PER_SECOND
  durationSeconds.value = Math.max(MIN_DURATION_S, seconds)
}

watch(
  ticker,
  async () => {
    await nextTick()
    recalcDuration()
  },
  { flush: 'post' },
)

onMounted(() => {
  recalcDuration()
  if (typeof ResizeObserver !== 'undefined' && trackRef.value) {
    resizeObserver = new ResizeObserver(() => recalcDuration())
    resizeObserver.observe(trackRef.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  resizeObserver = null
})
</script>

<template>
  <footer
    class="ticker"
    :data-status="status"
    aria-label="Race commentary ticker"
  >
    <div class="rosette">
      <span
        class="dot"
        aria-hidden="true"
      />
      <Radio
        :size="14"
        aria-hidden="true"
      />
      <span class="status-label">{{ status }}</span>
    </div>
    <div
      class="marquee"
      role="status"
      aria-live="off"
    >
      <div
        ref="trackRef"
        class="track"
        :style="{ animationDuration: `${durationSeconds}s` }"
      >
        <span
          v-for="(item, index) in ticker"
          :key="`a-${index}`"
          class="item"
        >
          <span
            class="bullet"
            aria-hidden="true"
          >▍</span>
          {{ item }}
        </span>
        <span
          v-for="(item, index) in ticker"
          :key="`b-${index}`"
          class="item"
          aria-hidden="true"
        >
          <span class="bullet">▍</span>
          {{ item }}
        </span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.ticker {
  display: grid;
  grid-template-columns: auto 1fr;
  align-items: center;
  gap: var(--space-3);
  padding-inline: var(--space-3);
  padding-block: var(--space-2);
  background: var(--stage-glass);
  backdrop-filter: blur(14px);
  border: 1px solid var(--divider);
  border-radius: var(--radius-md);
  overflow: hidden;
}

.rosette {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding-inline: var(--space-2);
  padding-block: 4px;
  border-radius: var(--radius-sm);
  background: rgb(0 0 0 / 30%);
  color: var(--ink-broadcast);
}

.dot {
  inline-size: 8px;
  block-size: 8px;
  border-radius: 50%;
  background: var(--ink-broadcast-soft);
  flex-shrink: 0;
}

.ticker[data-status='live'] .dot {
  background: var(--signal);
  box-shadow: 0 0 8px var(--signal);
  animation: blink 1.4s ease-in-out infinite;
}

.ticker[data-status='final'] .dot {
  background: var(--brass);
  box-shadow: var(--glow-brass);
}

.ticker[data-status='paused'] .dot {
  background: var(--amber);
}

.ticker[data-status='ready'] .dot {
  background: var(--brand);
  box-shadow: var(--glow-brand);
}

.status-label {
  font-family: var(--font-mono);
  font-size: var(--type-scale-xs);
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.marquee {
  overflow: hidden;
  position: relative;
  mask-image: linear-gradient(
    90deg,
    transparent 0,
    #000 32px,
    #000 calc(100% - 32px),
    transparent 100%
  );
}

.track {
  display: inline-flex;
  white-space: nowrap;
  gap: var(--space-6);
  animation-name: scroll;
  animation-timing-function: linear;
  animation-iteration-count: infinite;
  animation-duration: 28s;
  will-change: transform;
}

.item {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  font-family: var(--font-mono);
  font-size: var(--type-scale-sm);
  color: var(--ink-broadcast);
  letter-spacing: 0.04em;
}

.bullet {
  color: var(--brand);
}

@keyframes scroll {
  0% {
    transform: translateX(0);
  }

  100% {
    transform: translateX(-50%);
  }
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
  .track {
    animation: none;
  }

  .dot {
    animation: none !important;
  }
}
</style>
