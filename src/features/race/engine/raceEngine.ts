import { defineStore } from 'pinia'
import { useHorsesStore } from '@/stores/horsesStore'
import { useRaceStore } from '@/stores/raceStore'
import { useTelemetryStore } from '@/stores/telemetryStore'
import { useAnnouncerStore } from '@/stores/announcerStore'
import { useSettingsStore } from '@/stores/settingsStore'
import { useCinematicStore } from '@/stores/cinematicStore'
import { generateProgram as buildProgram } from './programGenerator'
import {
  effectiveTopSpeed,
  integratePosition,
  integrateVelocity,
  staminaIncrement,
} from './physics'
import { createTickClock, type TickClockController } from './tickClock'
import { mulberry32, gaussian, type PRNG } from '@/lib/prng'
import { defaultSeed, deriveSeed, readSeedFromHash } from '@/lib/seed'
import { RACE_CONFIG } from '@/config/raceConfig'
import {
  phraseProgramReady,
  phraseRoundFinished,
  phraseRoundPaused,
  phraseRoundResumed,
  phraseRoundStart,
} from '@/lib/a11y'
import type { FinisherEntry, RoundResult } from '@/features/race/types'

const SAFETY_MAX_ROUND_SECONDS = 600

export const useRaceEngine = defineStore('raceEngine', () => {
  const horses = useHorsesStore()
  const race = useRaceStore()
  const telemetry = useTelemetryStore()
  const announcer = useAnnouncerStore()
  const settings = useSettingsStore()
  const cinematic = useCinematicStore()

  let clock: TickClockController | null = null
  let physicsRng: PRNG = mulberry32(1)
  let tickCounter = 0

  function generate(seed?: number): void {
    clock?.stop()
    clock = null
    cinematic.reset()
    const fromUrl = typeof window === 'undefined' ? null : readSeedFromHash(window.location.hash)
    const nextSeed = seed ?? fromUrl ?? defaultSeed()
    horses.regenerate(nextSeed)
    race.setSeed(nextSeed)
    telemetry.reset()
    const program = buildProgram(nextSeed, horses.roster)
    race.setProgram(program)
    announcer.announce(phraseProgramReady(program.length))
  }

  async function start(): Promise<void> {
    if (race.isCompleted) return
    if (!race.hasProgram) return
    cinematic.closeRoundSummary()
    if (race.activeRound === null) beginRound(race.currentRoundIndex)
    if (settings.effectiveMotion === 'reduce') {
      runReducedMotionFromCurrent()
      return
    }
    await cinematic.runCountdown()
    ensureClock().start()
  }

  function pause(): void {
    if (!race.isRunning) return
    clock?.pause()
    race.setStatus('paused')
    const index = race.activeRound?.index ?? race.currentRoundIndex
    announcer.announce(phraseRoundPaused(index + 1))
  }

  function resume(): void {
    if (!race.isPaused) return
    if (settings.effectiveMotion === 'reduce') {
      race.setStatus('running')
      runReducedMotionFromCurrent()
      return
    }
    race.setStatus('running')
    ensureClock().resume()
    const index = race.activeRound?.index ?? race.currentRoundIndex
    announcer.announce(phraseRoundResumed(index + 1))
  }

  function toggleStartPause(): void {
    if (race.isRunning) pause()
    else if (race.isPaused) resume()
    else void start()
  }

  function reset(): void {
    clock?.stop()
    clock = null
    cinematic.reset()
    race.reset()
    telemetry.reset()
  }

  function continueToNextRound(): void {
    cinematic.closeRoundSummary()
    if (race.isCompleted || !race.hasProgram) return
    void start()
  }

  function ensureClock(): TickClockController {
    if (clock) return clock
    clock = createTickClock({ onTick: handleTick })
    return clock
  }

  function beginRound(index: number): void {
    const round = race.program[index]
    if (!round) return
    tickCounter = 0
    physicsRng = mulberry32(deriveSeed(race.seed, (index + 1) * 1000))
    const runners = round.horseIds.map((horseId, laneIndex) => ({
      horseId,
      laneIndex,
      position: 0,
      velocity: 0,
      staminaUsed: 0,
      finished: false,
      finishTime: null,
    }))
    race.setActiveRound({ index, distance: round.distance, elapsed: 0, runners })
    telemetry.beginRound(index)
    race.setStatus('running')
    announcer.announce(phraseRoundStart(index + 1, round.distance))
  }

  function handleTick(dt: number): void {
    const scaled = dt * RACE_CONFIG.simulationSpeed
    const safeDt = Math.min(Math.max(scaled, 0), 0.16)
    advance(safeDt)
    if (isRoundComplete()) finishRound()
  }

  function advance(dt: number): void {
    let sampleable = false
    tickCounter = tickCounter + 1
    race.commitTick((round) => {
      round.elapsed += dt
      for (const runner of round.runners) {
        if (runner.finished) continue
        const horse = horses.getById(runner.horseId)
        if (!horse) continue
        const progress = round.distance > 0 ? runner.position / round.distance : 0
        const eTop = effectiveTopSpeed(horse, round.distance, runner.staminaUsed, progress)
        const newVelocity = integrateVelocity(runner.velocity, eTop, dt, gaussian(physicsRng))
        const newPosition = integratePosition(runner.position, newVelocity, dt)
        if (newPosition >= round.distance) {
          const overshoot = newPosition - round.distance
          const reverseDt = newVelocity > 0 ? overshoot / newVelocity : 0
          runner.finished = true
          runner.finishTime = Math.max(0, round.elapsed - reverseDt)
          runner.position = round.distance
          runner.velocity = newVelocity
        } else {
          runner.position = newPosition
          runner.velocity = newVelocity
          runner.staminaUsed += staminaIncrement(newVelocity, dt)
        }
      }
      sampleable = true
    })
    if (sampleable && tickCounter % RACE_CONFIG.telemetrySampleEveryTicks === 0) {
      sampleTelemetry()
    }
  }

  function sampleTelemetry(): void {
    const round = race.activeRound
    if (!round) return
    for (const runner of round.runners) {
      telemetry.appendSample(runner.horseId, {
        t: round.elapsed,
        position: runner.position,
        velocity: runner.velocity,
      })
    }
  }

  function isRoundComplete(): boolean {
    const round = race.activeRound
    if (!round) return false
    return round.runners.every((runner) => runner.finished)
  }

  function finishRound(): void {
    const round = race.activeRound
    if (!round) return
    const sorted = [...round.runners].sort((a, b) => {
      const aTime = a.finishTime ?? Number.POSITIVE_INFINITY
      const bTime = b.finishTime ?? Number.POSITIVE_INFINITY
      return aTime - bTime
    })
    const finishers: FinisherEntry[] = sorted.map((runner, index) => ({
      horseId: runner.horseId,
      finishTime: runner.finishTime ?? Number.POSITIVE_INFINITY,
      position: index + 1,
    }))
    const result: RoundResult = {
      roundIndex: round.index,
      distance: round.distance,
      finishers,
    }
    telemetry.commitRound(round.index, round.distance)
    const finishedIndex = round.index
    race.recordResult(result)
    const podium = finishers.slice(0, 3).map((f) => ({
      name: horses.getById(f.horseId)?.name ?? 'Unknown',
      time: f.finishTime,
    }))
    announcer.announce(phraseRoundFinished(finishedIndex + 1, podium))
    clock?.pause()
    if (race.isCompleted) {
      clock?.stop()
      return
    }
    cinematic.openRoundSummary(finishedIndex)
  }

  function runReducedMotionFromCurrent(): void {
    const dt = RACE_CONFIG.tickDt
    let safety = 0
    while (!isRoundComplete() && safety < SAFETY_MAX_ROUND_SECONDS / dt) {
      advance(dt)
      safety++
    }
    finishRound()
  }

  return {
    generate,
    start,
    pause,
    resume,
    toggleStartPause,
    reset,
    continueToNextRound,
  }
})
