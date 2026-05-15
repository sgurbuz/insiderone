<script setup lang="ts">
import { computed } from 'vue'
import { scaleLinear } from 'd3-scale'
import { line as d3Line, curveBasis } from 'd3-shape'
import { useHorsesStore } from '@/stores/horsesStore'
import { useTelemetryStore, type TelemetrySample } from '@/stores/telemetryStore'

const props = withDefaults(
  defineProps<{
    roundIndex: number
    distance: number
    height?: number
    width?: number
  }>(),
  { height: 140, width: 480 },
)

const telemetry = useTelemetryStore()
const horses = useHorsesStore()

const margin = { top: 12, right: 12, bottom: 24, left: 32 }

const innerWidth = computed(() => props.width - margin.left - margin.right)
const innerHeight = computed(() => props.height - margin.top - margin.bottom)

const round = computed(() =>
  telemetry.completedRounds.find((entry) => entry.roundIndex === props.roundIndex),
)

const tracesAndScales = computed(() => {
  const r = round.value
  if (!r) return null
  let maxT = 0
  const series: Array<{ horseId: number; samples: ReadonlyArray<TelemetrySample> }> = []
  for (const [horseId, samples] of r.byHorse) {
    series.push({ horseId, samples })
    const last = samples[samples.length - 1]
    if (last && last.t > maxT) maxT = last.t
  }
  if (maxT === 0) maxT = 1
  const x = scaleLinear().domain([0, maxT]).range([0, innerWidth.value])
  const y = scaleLinear().domain([0, props.distance]).range([innerHeight.value, 0])
  const lineBuilder = d3Line<TelemetrySample>()
    .x((s) => x(s.t))
    .y((s) => y(s.position))
    .curve(curveBasis)
  return {
    series,
    x,
    y,
    lineBuilder,
    maxT,
  }
})

function silkOf(horseId: number): string {
  return horses.getById(horseId)?.silkColor ?? 'var(--ink-muted)'
}

const xTicks = computed(() => {
  const data = tracesAndScales.value
  if (!data) return []
  const ticks = data.x.ticks(5)
  return ticks.map((value) => ({ value, label: `${value.toFixed(0)}s`, x: data.x(value) }))
})

const yTicks = computed(() => {
  const data = tracesAndScales.value
  if (!data) return []
  const ticks = data.y.ticks(4)
  return ticks.map((value) => ({ value, label: `${value}m`, y: data.y(value) }))
})
</script>

<template>
  <figure class="chart">
    <figcaption class="caption">
      Position vs. time · round {{ roundIndex + 1 }}
    </figcaption>
    <svg
      :viewBox="`0 0 ${width} ${height}`"
      role="img"
      :aria-label="`Position over time chart for round ${roundIndex + 1}, distance ${distance} metres`"
      class="svg"
    >
      <g :transform="`translate(${margin.left}, ${margin.top})`">
        <g class="grid">
          <line
            v-for="tick in yTicks"
            :key="`yg-${tick.value}`"
            :x1="0"
            :x2="innerWidth"
            :y1="tick.y"
            :y2="tick.y"
          />
        </g>
        <g class="axis y-axis">
          <text
            v-for="tick in yTicks"
            :key="`y-${tick.value}`"
            :x="-6"
            :y="tick.y"
            dy="0.32em"
          >
            {{ tick.label }}
          </text>
        </g>
        <g class="axis x-axis">
          <text
            v-for="tick in xTicks"
            :key="`x-${tick.value}`"
            :x="tick.x"
            :y="innerHeight + 16"
          >
            {{ tick.label }}
          </text>
        </g>
        <g
          v-if="tracesAndScales"
          class="lines"
        >
          <path
            v-for="trace in tracesAndScales.series"
            :key="trace.horseId"
            :d="tracesAndScales.lineBuilder([...trace.samples]) ?? ''"
            :stroke="silkOf(trace.horseId)"
            fill="none"
          />
        </g>
      </g>
    </svg>
  </figure>
</template>

<style scoped>
.chart {
  margin: 0;
  padding-inline: var(--space-3);
  padding-block: var(--space-2);
  background: var(--bg-surface);
}

.caption {
  font-size: var(--type-scale-xs);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--ink-muted);
  margin-block-end: var(--space-1);
}

.svg {
  inline-size: 100%;
  block-size: auto;
  max-block-size: 100%;
  display: block;
}

.grid line {
  stroke: var(--divider);
  stroke-width: 1;
  shape-rendering: crispedges;
}

.axis text {
  fill: var(--ink-muted);
  font-size: 10px;
  font-family: var(--font-body);
  font-variant-numeric: tabular-nums;
}

.y-axis text {
  text-anchor: end;
}

.x-axis text {
  text-anchor: middle;
}

.lines path {
  fill: none;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 85%;
  transition: opacity var(--dur-fast) var(--ease-out);
}

.lines path:hover {
  opacity: 100%;
  stroke-width: 2.5;
}
</style>
