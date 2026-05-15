import { defineStore } from 'pinia'
import { computed, ref, shallowRef } from 'vue'
import type { ActiveRoundState, ProgramRound, RaceStatus, RoundResult } from '@/features/race/types'
import { defaultSeed } from '@/lib/seed'

export const useRaceStore = defineStore('race', () => {
  const seed = ref<number>(defaultSeed())
  const program = ref<ReadonlyArray<ProgramRound>>([])
  const results = ref<ReadonlyArray<RoundResult>>([])
  const status = ref<RaceStatus>('idle')
  const currentRoundIndex = ref<number>(-1)
  const activeRound = shallowRef<ActiveRoundState | null>(null)

  const hasProgram = computed(() => program.value.length > 0)
  const isRunning = computed(() => status.value === 'running')
  const isPaused = computed(() => status.value === 'paused')
  const isCompleted = computed(() => status.value === 'completed')
  const isReady = computed(() => status.value === 'ready')
  const canStart = computed(
    () => hasProgram.value && (status.value === 'ready' || status.value === 'paused'),
  )
  const totalRounds = computed(() => program.value.length)
  const completedRoundCount = computed(() => results.value.length)
  const nextRound = computed<ProgramRound | undefined>(() => {
    const idx = currentRoundIndex.value
    return idx >= 0 && idx < program.value.length ? program.value[idx] : undefined
  })

  const leaderId = computed<number | null>(() => {
    const round = activeRound.value
    if (!round) return null
    const finished = round.runners.filter((runner) => runner.finished)
    if (finished.length > 0) {
      const winner = [...finished].sort(
        (a, b) => (a.finishTime ?? Infinity) - (b.finishTime ?? Infinity),
      )[0]
      if (winner) return winner.horseId
    }
    const running = round.runners.filter((runner) => !runner.finished)
    if (running.length === 0) return null
    const ranked = [...running].sort((a, b) => b.position - a.position)
    return ranked[0]?.horseId ?? null
  })

  const leaderGap = computed<number | null>(() => {
    const round = activeRound.value
    if (!round || round.runners.length < 2) return null
    const sorted = [...round.runners].sort((a, b) => b.position - a.position)
    const first = sorted[0]
    const second = sorted[1]
    if (!first || !second) return null
    return first.position - second.position
  })

  function setSeed(value: number): void {
    seed.value = value
  }

  function setProgram(rounds: ReadonlyArray<ProgramRound>): void {
    program.value = rounds
    results.value = []
    activeRound.value = null
    currentRoundIndex.value = rounds.length > 0 ? 0 : -1
    status.value = rounds.length > 0 ? 'ready' : 'idle'
  }

  function setStatus(value: RaceStatus): void {
    status.value = value
  }

  function setActiveRound(round: ActiveRoundState | null): void {
    activeRound.value = round
  }

  function commitTick(updater: (round: ActiveRoundState) => void): void {
    const round = activeRound.value
    if (!round) return
    updater(round)
    activeRound.value = { ...round }
  }

  function recordResult(result: RoundResult): void {
    results.value = [...results.value, result]
    const finishedAll = results.value.length >= program.value.length
    if (finishedAll) {
      currentRoundIndex.value = -1
      activeRound.value = null
      status.value = 'completed'
    } else {
      currentRoundIndex.value = results.value.length
      activeRound.value = null
      status.value = 'ready'
    }
  }

  function reset(): void {
    program.value = []
    results.value = []
    currentRoundIndex.value = -1
    activeRound.value = null
    status.value = 'idle'
  }

  return {
    seed,
    program,
    results,
    status,
    currentRoundIndex,
    activeRound,
    hasProgram,
    isRunning,
    isPaused,
    isCompleted,
    isReady,
    canStart,
    totalRounds,
    completedRoundCount,
    nextRound,
    leaderId,
    leaderGap,
    setSeed,
    setProgram,
    setStatus,
    setActiveRound,
    commitTick,
    recordResult,
    reset,
  }
})
