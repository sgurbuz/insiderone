import { describe, it, expect } from 'vitest'
import {
  effectiveTopSpeed,
  effortMultiplier,
  fatigueFactor,
  integratePosition,
  integrateVelocity,
  preferenceMultiplier,
  staminaIncrement,
} from '@/features/race/engine/physics'
import { PHYSICS } from '@/config/raceConfig'
import type { Horse } from '@/features/horses/types'

function makeHorse(overrides: Partial<Horse> = {}): Horse {
  return {
    id: 1,
    name: 'Test',
    silkColor: '#000000',
    conditionScore: 60,
    topSpeed: 18,
    acceleration: 3,
    staminaMultiplier: 1,
    preference: 'miler',
    effortStyle: 'even',
    ...overrides,
  }
}

describe('preferenceMultiplier', () => {
  it('peaks at the preferred distance', () => {
    const sprintAt1300 = preferenceMultiplier(1300, 'sprinter')
    const sprintAt2200 = preferenceMultiplier(2200, 'sprinter')
    expect(sprintAt1300).toBeGreaterThan(sprintAt2200)
  })

  it('stays within sensible bounds', () => {
    for (const distance of [1200, 1400, 1600, 1800, 2000, 2200]) {
      for (const preference of ['sprinter', 'miler', 'stayer'] as const) {
        const value = preferenceMultiplier(distance, preference)
        expect(value).toBeGreaterThan(0.85)
        expect(value).toBeLessThan(1.1)
      }
    }
  })
})

describe('fatigueFactor', () => {
  it('returns 0 at the start of a race', () => {
    const horse = makeHorse()
    expect(fatigueFactor(0, horse, 1200)).toBe(0)
  })

  it('caps at 1', () => {
    const horse = makeHorse({ staminaMultiplier: 1 })
    expect(fatigueFactor(99_999, horse, 1200)).toBe(1)
  })
})

describe('effectiveTopSpeed', () => {
  it('reduces effective top speed as fatigue builds', () => {
    const horse = makeHorse({ topSpeed: 20 })
    const fresh = effectiveTopSpeed(horse, 1600, 0)
    const tired = effectiveTopSpeed(horse, 1600, horse.staminaMultiplier * 1600 * 0.5)
    expect(fresh).toBeGreaterThan(tired)
  })

  it('lets a closer overtake a front-runner in the final phase', () => {
    const front = makeHorse({ id: 1, topSpeed: 18, effortStyle: 'front' })
    const closer = makeHorse({ id: 2, topSpeed: 18, effortStyle: 'closer' })
    const earlyFront = effectiveTopSpeed(front, 1600, 0, 0.2)
    const earlyCloser = effectiveTopSpeed(closer, 1600, 0, 0.2)
    expect(earlyFront).toBeGreaterThan(earlyCloser)
    const lateFront = effectiveTopSpeed(front, 1600, 0, 0.85)
    const lateCloser = effectiveTopSpeed(closer, 1600, 0, 0.85)
    expect(lateCloser).toBeGreaterThan(lateFront)
  })
})

describe('effortMultiplier', () => {
  it('peaks earlier for front-runners than closers', () => {
    expect(effortMultiplier(0.22, 'front')).toBeGreaterThan(effortMultiplier(0.78, 'front'))
    expect(effortMultiplier(0.78, 'closer')).toBeGreaterThan(effortMultiplier(0.22, 'closer'))
  })

  it('stays within plausible tactical bounds', () => {
    for (const style of ['front', 'even', 'closer'] as const) {
      for (let p = 0; p <= 1; p += 0.1) {
        const value = effortMultiplier(p, style)
        expect(value).toBeGreaterThanOrEqual(0.95)
        expect(value).toBeLessThanOrEqual(1.07)
      }
    }
  })
})

describe('integrateVelocity', () => {
  it('ramps velocity toward effective top', () => {
    const target = 20
    let velocity = 0
    for (let i = 0; i < 200; i++) {
      velocity = integrateVelocity(velocity, target, 0.05, 0)
    }
    expect(velocity).toBeGreaterThan(target * 0.95)
    expect(velocity).toBeLessThanOrEqual(target)
  })

  it('clamps to non-negative values', () => {
    const v = integrateVelocity(0, 0, 0.05, -100)
    expect(v).toBeGreaterThanOrEqual(0)
  })
})

describe('integratePosition', () => {
  it('moves forward when velocity is positive', () => {
    expect(integratePosition(0, 10, 0.5)).toBe(5)
  })
})

describe('staminaIncrement', () => {
  it('grows with velocity', () => {
    const slow = staminaIncrement(5, 0.05)
    const fast = staminaIncrement(20, 0.05)
    expect(fast).toBeGreaterThan(slow)
  })

  it('matches the coefficient formula at a known point', () => {
    const v = 10
    const dt = 0.1
    const expected = PHYSICS.staminaBurnCoefficient * Math.pow(v, PHYSICS.staminaCostExponent) * dt
    expect(staminaIncrement(v, dt)).toBeCloseTo(expected, 12)
  })
})
