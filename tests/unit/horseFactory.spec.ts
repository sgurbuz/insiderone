import { describe, it, expect } from 'vitest'
import { generateHorses } from '@/features/horses/horseFactory'
import { RACE_CONFIG } from '@/config/raceConfig'

describe('generateHorses', () => {
  it('produces the configured number of horses', () => {
    const horses = generateHorses(1)
    expect(horses).toHaveLength(RACE_CONFIG.totalHorses)
  })

  it('assigns unique silk colours', () => {
    const horses = generateHorses(7)
    const colours = horses.map((h) => h.silkColor)
    expect(new Set(colours).size).toBe(colours.length)
  })

  it('assigns unique names', () => {
    const horses = generateHorses(13)
    const names = horses.map((h) => h.name)
    expect(new Set(names).size).toBe(names.length)
  })

  it('assigns unique ids one through twenty', () => {
    const horses = generateHorses(99)
    const ids = horses.map((h) => h.id)
    expect(ids).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20])
  })

  it('clamps condition score to the configured range', () => {
    const horses = generateHorses(2024)
    for (const horse of horses) {
      expect(horse.conditionScore).toBeGreaterThanOrEqual(RACE_CONFIG.conditionRange.min)
      expect(horse.conditionScore).toBeLessThanOrEqual(RACE_CONFIG.conditionRange.max)
    }
  })

  it('is deterministic for a given seed', () => {
    const a = generateHorses(123)
    const b = generateHorses(123)
    expect(a).toEqual(b)
  })
})
