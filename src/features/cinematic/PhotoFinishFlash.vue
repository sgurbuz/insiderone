<script setup lang="ts">
import { useCinematicStore } from '@/stores/cinematicStore'

const cinematic = useCinematicStore()
</script>

<template>
  <Transition name="flash">
    <div
      v-if="cinematic.showPhotoFinish"
      class="photo-finish"
      aria-hidden="true"
    >
      <div class="flash" />
      <div class="stamp">
        <span class="rule" />
        <span class="label">WINNER</span>
        <span class="rule" />
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.photo-finish {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: var(--z-cinematic);
  display: grid;
  place-items: center;
}

.flash {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in oklab, var(--signal) 70%, white) 50%,
    transparent 100%
  );
  mix-blend-mode: screen;
  animation: flash-sweep 760ms var(--ease-cinematic) forwards;
}

.stamp {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding-inline: var(--space-6);
  padding-block: var(--space-3);
  background: color-mix(in oklab, var(--stage) 90%, transparent);
  border: 1px solid color-mix(in oklab, var(--signal) 60%, transparent);
  box-shadow: var(--glow-signal);
  border-radius: var(--radius-sm);
  animation: stamp-in 760ms var(--ease-spring);
}

.rule {
  inline-size: 28px;
  block-size: 1px;
  background: var(--signal);
}

.label {
  font-family: var(--font-display);
  font-weight: 700;
  font-size: var(--type-scale-xl);
  letter-spacing: 0.18em;
  color: var(--ink-broadcast);
  text-transform: uppercase;
}

@keyframes flash-sweep {
  0% {
    transform: translateX(-100%);
    opacity: 0%;
  }

  18% {
    opacity: 100%;
  }

  50% {
    transform: translateX(0);
    opacity: 95%;
  }

  100% {
    transform: translateX(100%);
    opacity: 0%;
  }
}

@keyframes stamp-in {
  0% {
    transform: translateY(8px) scale(0.85);
    opacity: 0%;
  }

  35% {
    transform: translateY(0) scale(1.05);
    opacity: 100%;
  }

  100% {
    transform: scale(1);
    opacity: 100%;
  }
}

.flash-enter-active,
.flash-leave-active {
  transition: opacity var(--dur-base) var(--ease-out);
}

.flash-enter-from,
.flash-leave-to {
  opacity: 0%;
}

@media (prefers-reduced-motion: reduce) {
  .flash {
    animation: none;
    opacity: 60%;
  }

  .stamp {
    animation: none;
  }
}
</style>
