<script setup lang="ts">
import { computed } from 'vue'
import { HORSE_GALLOP_PATH } from './horseGallopPath'

const props = withDefaults(
  defineProps<{
    silkColor: string
    number: number
    name: string
    progress: number
    velocity: number
    finished: boolean
    leader: boolean
    position?: number | undefined
    reducedMotion: boolean
    gallopPhase: number
  }>(),
  { position: undefined },
)

const clamped = computed(() => Math.min(1, Math.max(0, props.progress)))
const transitionStyle = computed(() => (props.reducedMotion ? 'none' : 'transform 80ms linear'))
const bobDuration = computed(() => {
  if (props.reducedMotion) return '0s'
  if (!props.velocity) return '0.5s'
  const intensity = Math.max(0.24, 0.6 - props.velocity / 60)
  return `${intensity.toFixed(3)}s`
})
const positionLabel = computed(() => {
  if (!props.finished || props.position === undefined) return ''
  return `position ${props.position}`
})
const ariaLabel = computed(() => {
  const positionFragment = positionLabel.value ? `, ${positionLabel.value}` : ''
  return `Horse ${props.number}, ${props.name}${positionFragment}`
})
const bobDelay = computed(() => `-${((props.gallopPhase % 1) * 0.5).toFixed(3)}s`)
</script>

<template>
  <div
    class="sprite"
    :style="{
      transform: `translateX(${clamped * 100}%)`,
      transition: transitionStyle,
      '--silk': silkColor,
      '--bob-duration': bobDuration,
      '--bob-delay': bobDelay,
    }"
    :data-finished="finished || undefined"
    :data-leader="leader || undefined"
    :aria-label="ariaLabel"
  >
    <div
      class="rig"
      aria-hidden="true"
    >
      <div
        class="trail"
        aria-hidden="true"
      />
      <div
        class="dust"
        aria-hidden="true"
      />
      <svg
        class="horse"
        viewBox="0 0 220 220"
        preserveAspectRatio="xMidYMax meet"
        focusable="false"
      >
        <path
          class="silhouette"
          :d="HORSE_GALLOP_PATH"
          fill-rule="evenodd"
        />
        <g class="saddle">
          <path
            class="blanket"
            d="M 96 100
               C 100 90 124 84 150 90
               L 158 102
               C 158 116 152 124 138 128
               L 108 130
               C 100 130 94 118 96 100 Z"
          />
        </g>
        <g class="jockey">
          <path
            class="silks-body"
            d="M 116 86
               C 116 70 124 60 138 60
               C 152 60 158 72 156 88
               C 152 100 138 104 124 100
               C 118 96 114 92 116 86 Z"
          />
          <circle
            class="helmet"
            cx="142"
            cy="52"
            r="9"
          />
          <path
            class="visor"
            d="M 133 54 Q 149 54 149 60 L 133 60 Z"
          />
        </g>
        <text
          class="bib"
          x="128"
          y="116"
          text-anchor="middle"
          dominant-baseline="middle"
        >
          {{ number }}
        </text>
      </svg>
    </div>
  </div>
</template>

<style scoped>
.sprite {
  position: absolute;
  inset-block: 0;
  inset-inline-start: 0;
  inline-size: calc(100% - 50px);
  display: flex;
  align-items: center;
  pointer-events: none;
  will-change: transform;
}

.rig {
  position: relative;
  inline-size: 124px;
  block-size: 80px;
  transform: translateX(-50%) translateY(0);
  animation: bob var(--bob-duration, 0.5s) ease-in-out infinite;
  animation-delay: var(--bob-delay, 0s);
}

.sprite[data-finished] .rig {
  animation: none;
}

.horse {
  inline-size: 100%;
  block-size: 100%;
  overflow: visible;
}

.silhouette {
  fill: var(--bay-body);
  stroke: rgb(0 0 0 / 50%);
  stroke-width: 1.2;
  stroke-linejoin: round;
  filter: drop-shadow(0 2px 3px rgb(0 0 0 / 55%));
}

.saddle .blanket {
  fill: var(--silk);
  stroke: rgb(0 0 0 / 55%);
  stroke-width: 1.4;
  filter: drop-shadow(0 1px 2px rgb(0 0 0 / 35%));
}

.jockey .silks-body {
  fill: var(--jockey-body);
  stroke: rgb(0 0 0 / 60%);
  stroke-width: 1.2;
  filter: drop-shadow(0 1px 1.5px rgb(0 0 0 / 45%));
}

.jockey .helmet {
  fill: var(--silk);
  stroke: rgb(0 0 0 / 65%);
  stroke-width: 1.2;
  filter: drop-shadow(0 1px 1.5px rgb(0 0 0 / 55%));
}

.jockey .visor {
  fill: rgb(0 0 0 / 70%);
}

.bib {
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 800;
  fill: #fff;
  paint-order: stroke;
  stroke: rgb(0 0 0 / 75%);
  stroke-width: 3;
  letter-spacing: 0.04em;
}

.trail {
  position: absolute;
  inset-block: 30%;
  inset-inline-start: -60px;
  inline-size: 90px;
  background: linear-gradient(
    to left,
    color-mix(in oklab, var(--silk) 32%, transparent),
    transparent
  );
  filter: blur(8px);
  opacity: 50%;
  pointer-events: none;
}

.sprite[data-finished] .trail {
  opacity: 0%;
}

.dust {
  position: absolute;
  inset-block-end: 4px;
  inset-inline-start: -8px;
  inline-size: 36px;
  block-size: 12px;
  background:
    radial-gradient(
      circle at 70% 60%,
      color-mix(in oklab, var(--ink-broadcast-soft) 36%, transparent),
      transparent 60%
    ),
    radial-gradient(
      circle at 30% 70%,
      color-mix(in oklab, var(--ink-broadcast-soft) 22%, transparent),
      transparent 65%
    );
  filter: blur(5px);
  opacity: 65%;
  pointer-events: none;
}

.sprite[data-finished] .dust {
  opacity: 0%;
}

.sprite[data-leader] .helmet {
  filter: drop-shadow(0 0 4px var(--brass-strong));
}

@keyframes bob {
  0%,
  100% {
    transform: translateX(-50%) translateY(0);
  }

  50% {
    transform: translateX(-50%) translateY(-1.2px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .rig {
    animation: none !important;
  }
}
</style>
