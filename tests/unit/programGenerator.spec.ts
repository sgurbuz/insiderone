import { describe, it, expect } from 'vitest'
import { generateProgram } from '@/features/race/engine/programGenerator'
import { generateHorses } from '@/features/horses/horseFactory'
import { RACE_CONFIG } from '@/config/raceConfig'

describe('generateProgram', () => {
  const horses = generateHorses(42)
  const program = generateProgram(42, horses)

  it('produces exactly six rounds', () => {
    expect(program).toHaveLength(6)
  })

  it('uses the canonical distance sequence', () => {
    expect(program.map((round) => round.distance)).toEqual([...RACE_CONFIG.roundDistances])
  })

  it('assigns ten unique horses per round', () => {
    for (const round of program) {
      expect(round.horseIds).toHaveLength(RACE_CONFIG.horsesPerRound)
      expect(new Set(round.horseIds).size).toBe(RACE_CONFIG.horsesPerRound)
    }
  })

  it('is deterministic for a given seed and roster', () => {
    const again = generateProgram(42, horses)
    expect(again.map((r) => r.horseIds)).toEqual(program.map((r) => r.horseIds))
  })

  it('diverges across seeds', () => {
    const otherHorses = generateHorses(43)
    const other = generateProgram(43, otherHorses)
    const sameLineups = program.every((round, idx) => {
      const otherRound = other[idx]
      if (!otherRound) return false
      return JSON.stringify(round.horseIds) === JSON.stringify(otherRound.horseIds)
    })
    expect(sameLineups).toBe(false)
  })
})
