import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import { RACE_CONFIG } from '@/config/raceConfig'

const MAX_SAMPLES_PER_HORSE = RACE_CONFIG.telemetryRingBufferSize * 4

export interface TelemetrySample {
  readonly t: number
  readonly position: number
  readonly velocity: number
}

export interface RoundTelemetry {
  readonly roundIndex: number
  readonly distance: number
  readonly byHorse: ReadonlyMap<number, ReadonlyArray<TelemetrySample>>
}

export const useTelemetryStore = defineStore('telemetry', () => {
  const live = shallowRef<Map<number, TelemetrySample[]>>(new Map())
  const liveRoundIndex = ref<number>(-1)
  const completedRounds = shallowRef<RoundTelemetry[]>([])

  function beginRound(roundIndex: number): void {
    liveRoundIndex.value = roundIndex
    live.value = new Map()
  }

  function appendSample(horseId: number, sample: TelemetrySample): void {
    const buffer = live.value
    let series = buffer.get(horseId)
    if (!series) {
      series = []
      buffer.set(horseId, series)
    }
    series.push(sample)
    if (series.length > MAX_SAMPLES_PER_HORSE) {
      series.splice(0, series.length - MAX_SAMPLES_PER_HORSE)
    }
    live.value = buffer
  }

  function commitRound(roundIndex: number, distance: number): void {
    const finalised = new Map<number, ReadonlyArray<TelemetrySample>>()
    for (const [horseId, samples] of live.value.entries()) {
      finalised.set(horseId, Object.freeze(samples.slice()))
    }
    completedRounds.value = [...completedRounds.value, { roundIndex, distance, byHorse: finalised }]
    live.value = new Map()
    liveRoundIndex.value = -1
  }

  function reset(): void {
    live.value = new Map()
    completedRounds.value = []
    liveRoundIndex.value = -1
  }

  return { live, liveRoundIndex, completedRounds, beginRound, appendSample, commitRound, reset }
})
