import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useRaceStore } from '@/stores/raceStore'
import type { ProgramRound, RoundResult } from '@/features/race/types'

const sampleProgram: ProgramRound[] = [
  { index: 0, distance: 1200, horseIds: Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) },
  { index: 1, distance: 1400, horseIds: Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]) },
]

const round0Result: RoundResult = {
  roundIndex: 0,
  distance: 1200,
  finishers: Object.freeze([
    { horseId: 1, finishTime: 60, position: 1 },
    { horseId: 2, finishTime: 61, position: 2 },
  ]),
}

const round1Result: RoundResult = {
  roundIndex: 1,
  distance: 1400,
  finishers: Object.freeze([{ horseId: 1, finishTime: 70, position: 1 }]),
}

describe('useRaceStore', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('transitions idle → ready when a program is set', () => {
    const race = useRaceStore()
    expect(race.status).toBe('idle')
    race.setProgram(sampleProgram)
    expect(race.status).toBe('ready')
    expect(race.totalRounds).toBe(2)
    expect(race.currentRoundIndex).toBe(0)
  })

  it('clears previous results when a new program is set', () => {
    const race = useRaceStore()
    race.setProgram(sampleProgram)
    race.recordResult(round0Result)
    expect(race.results).toHaveLength(1)
    race.setProgram(sampleProgram)
    expect(race.results).toHaveLength(0)
  })

  it('records results sequentially and transitions to completed', () => {
    const race = useRaceStore()
    race.setProgram(sampleProgram)
    race.recordResult(round0Result)
    expect(race.status).toBe('ready')
    expect(race.currentRoundIndex).toBe(1)
    race.recordResult(round1Result)
    expect(race.status).toBe('completed')
    expect(race.currentRoundIndex).toBe(-1)
    expect(race.completedRoundCount).toBe(2)
  })

  it('reset clears all state', () => {
    const race = useRaceStore()
    race.setProgram(sampleProgram)
    race.recordResult(round0Result)
    race.reset()
    expect(race.status).toBe('idle')
    expect(race.program).toHaveLength(0)
    expect(race.results).toHaveLength(0)
    expect(race.activeRound).toBeNull()
  })
})
