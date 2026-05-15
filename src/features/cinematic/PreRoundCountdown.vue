<script setup lang="ts">
import { computed } from 'vue'
import { useCinematicStore } from '@/stores/cinematicStore'

const cinematic = useCinematicStore()

const display = computed(() => {
  if (cinematic.countdownValue === null) return ''
  return String(cinematic.countdownValue)
})

const tone = computed(() => (cinematic.countdownValue === 'GO' ? 'go' : 'count'))
</script>

<template>
  <Transition name="fade">
    <div
      v-if="cinematic.showCountdown"
      class="countdown"
      aria-hidden="true"
    >
      <div class="ring" />
      <Transition
        name="value"
        mode="out-in"
      >
        <span
          :key="display"
          class="value"
          :data-tone="tone"
        >
          {{ display }}
        </span>
      </Transition>
    </div>
  </Transition>
</template>

<style scoped>
.countdown {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: radial-gradient(
    ellipse at center,
    rgb(0 0 0 / 70%) 0%,
    rgb(0 0 0 / 30%) 60%,
    transparent 100%
  );
  backdrop-filter: blur(2px);
  z-index: var(--z-cinematic);
  pointer-events: none;
}

.ring {
  position: absolute;
  inline-size: 280px;
  block-size: 280px;
  border-radius: 50%;
  border: 1px solid color-mix(in oklab, var(--brand) 35%, transparent);
  box-shadow: var(--glow-brand);
  animation: ring-pulse 1.2s var(--ease-cinematic) infinite;
}

.value {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-cinema);
  line-height: 0.9;
  color: var(--ink-broadcast);
  letter-spacing: -0.04em;
  text-shadow:
    0 4px 24px rgb(0 0 0 / 60%),
    0 0 32px color-mix(in oklab, var(--brand) 35%, transparent);
}

.value[data-tone='go'] {
  color: var(--signal-strong);
  text-shadow:
    0 4px 32px rgb(0 0 0 / 70%),
    0 0 48px color-mix(in oklab, var(--signal) 60%, transparent);
  font-size: calc(var(--type-scale-cinema) * 0.9);
}

@keyframes ring-pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 50%;
  }

  50% {
    transform: scale(1.08);
    opacity: 100%;
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity var(--dur-fast) var(--ease-out);
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0%;
}

.value-enter-active {
  animation: value-pop 320ms var(--ease-spring);
}

.value-leave-active {
  animation: value-fade 220ms var(--ease-in) forwards;
}

@keyframes value-pop {
  0% {
    transform: scale(0.4);
    opacity: 0%;
  }

  60% {
    transform: scale(1.1);
    opacity: 100%;
  }

  100% {
    transform: scale(1);
    opacity: 100%;
  }
}

@keyframes value-fade {
  0% {
    transform: scale(1);
    opacity: 100%;
  }

  100% {
    transform: scale(1.4);
    opacity: 0%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ring {
    animation: none;
  }

  .value-enter-active,
  .value-leave-active {
    animation: none;
  }
}
</style>
