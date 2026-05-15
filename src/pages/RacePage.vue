<script setup lang="ts">
import { ref } from 'vue'
import RaceControlBar from '@/features/race/RaceControlBar.vue'
import RaceTrack from '@/features/race/RaceTrack.vue'
import HudRail from '@/features/hud/HudRail.vue'
import CommentaryTicker from '@/features/broadcast/CommentaryTicker.vue'
import StandingsPanel from '@/features/standings/StandingsPanel.vue'
import RosterSheet from '@/features/horses/RosterSheet.vue'
import PodiumReveal from '@/features/cinematic/PodiumReveal.vue'
import RoundSummaryModal from '@/features/cinematic/RoundSummaryModal.vue'
import TrajectoryChartModal from '@/features/standings/TrajectoryChartModal.vue'
import LiveRegion from '@/ui/primitives/LiveRegion.vue'
import { useRaceEngine } from '@/features/race/engine/raceEngine'
import { useCinematicStore } from '@/stores/cinematicStore'
import { useKeyboardShortcuts } from '@/lib/keyboard'

const engine = useRaceEngine()
const cinematic = useCinematicStore()

const rosterOpen = ref(false)

function toggleRoster(): void {
  rosterOpen.value = !rosterOpen.value
}

function closeRoster(): void {
  rosterOpen.value = false
}

function modalOpen(): boolean {
  return cinematic.anyModalOpen
}

useKeyboardShortcuts([
  {
    key: ' ',
    handler: () => {
      if (modalOpen()) return
      engine.toggleStartPause()
    },
    description: 'Start or pause the race',
  },
  {
    key: 'g',
    handler: () => {
      if (modalOpen()) return
      engine.generate()
    },
    description: 'Generate a new program',
  },
  {
    key: 'r',
    handler: () => {
      if (modalOpen()) return
      engine.reset()
    },
    description: 'Reset all rounds',
  },
  {
    key: 'h',
    handler: () => {
      if (modalOpen()) return
      toggleRoster()
    },
    description: 'Toggle roster sheet',
  },
])
</script>

<template>
  <main class="page">
    <a
      class="skip-link"
      href="#stage"
    >Skip to race track</a>
    <LiveRegion />

    <header class="control-row">
      <RaceControlBar
        :roster-open="rosterOpen"
        @toggle-roster="toggleRoster"
      />
    </header>

    <section
      id="stage"
      class="hero"
      aria-label="Race broadcast"
    >
      <div class="stage-wrap">
        <RaceTrack />
      </div>
      <HudRail />
      <div class="standings-wrap">
        <StandingsPanel />
      </div>
    </section>

    <footer class="ticker-row">
      <CommentaryTicker />
    </footer>

    <RosterSheet
      :open="rosterOpen"
      @close="closeRoster"
    />
    <PodiumReveal />
    <RoundSummaryModal />
    <TrajectoryChartModal />
  </main>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
  padding: var(--space-4) var(--space-5);
  min-block-size: 100dvh;
  max-inline-size: 1760px;
  margin-inline: auto;
}

.skip-link {
  position: absolute;
  inset-block-start: var(--space-2);
  inset-inline-start: var(--space-2);
  padding: var(--space-2) var(--space-3);
  background: var(--brand);
  color: var(--ink-inverted);
  border-radius: var(--radius-sm);
  text-decoration: none;
  font-weight: 600;
  font-size: var(--type-scale-sm);
  transform: translateY(-200%);
  transition: transform var(--dur-base) var(--ease-out);
  z-index: var(--z-toast);
}

.skip-link:focus {
  transform: translateY(0);
}

.control-row {
  position: sticky;
  inset-block-start: var(--space-4);
  z-index: var(--z-sticky);
}

.hero {
  display: grid;
  flex-grow: 1;
  grid-template-columns: minmax(0, 1fr) 320px 320px;
  gap: var(--space-4);
  min-block-size: 0;
}

.stage-wrap {
  min-block-size: 0;
  display: flex;
}

.stage-wrap > * {
  flex: 1;
}

.standings-wrap {
  min-block-size: 0;
  display: flex;
}

.standings-wrap > * {
  flex: 1;
}

.ticker-row {
  position: sticky;
  inset-block-end: 0;
  z-index: var(--z-sticky);
  flex-shrink: 0;
}

@media (width <= 1440px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) 280px 280px;
  }
}

@media (width <= 1200px) {
  .hero {
    grid-template-columns: minmax(0, 1fr) 260px;
    grid-template-areas:
      'stage hud'
      'stage standings';
  }

  .stage-wrap {
    grid-area: stage;
  }

  .standings-wrap {
    grid-area: standings;
  }
}

@media (width <= 960px) {
  .hero {
    grid-template-columns: 1fr;
    grid-template-areas: none;
  }
}
</style>
