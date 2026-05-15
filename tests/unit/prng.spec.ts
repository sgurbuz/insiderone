import { describe, it, expect } from 'vitest'
import { mulberry32, randomInt, randomFloat, shuffle, pickN, gaussian } from '@/lib/prng'

describe('mulberry32', () => {
  it('produces deterministic sequence for a given seed', () => {
    const rngA = mulberry32(42)
    const rngB = mulberry32(42)
    const seqA = Array.from({ length: 12 }, () => rngA())
    const seqB = Array.from({ length: 12 }, () => rngB())
    expect(seqA).toEqual(seqB)
  })

  it('returns values in the half-open interval [0, 1)', () => {
    const rng = mulberry32(123)
    for (let i = 0; i < 1000; i++) {
      const value = rng()
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('different seeds diverge', () => {
    const a = mulberry32(1)()
    const b = mulberry32(2)()
    expect(a).not.toBe(b)
  })
})

describe('randomInt', () => {
  it('stays within inclusive bounds', () => {
    const rng = mulberry32(7)
    for (let i = 0; i < 500; i++) {
      const value = randomInt(rng, 1, 100)
      expect(value).toBeGreaterThanOrEqual(1)
      expect(value).toBeLessThanOrEqual(100)
      expect(Number.isInteger(value)).toBe(true)
    }
  })
})

describe('randomFloat', () => {
  it('stays within the half-open range', () => {
    const rng = mulberry32(11)
    for (let i = 0; i < 200; i++) {
      const value = randomFloat(rng, 0.5, 1.5)
      expect(value).toBeGreaterThanOrEqual(0.5)
      expect(value).toBeLessThan(1.5)
    }
  })
})

describe('shuffle', () => {
  it('does not mutate the original array', () => {
    const original = [1, 2, 3, 4, 5]
    const before = original.slice()
    shuffle(mulberry32(1), original)
    expect(original).toEqual(before)
  })

  it('preserves element multiset', () => {
    const source = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    const shuffled = shuffle(mulberry32(99), source)
    expect(shuffled.slice().sort((a, b) => a - b)).toEqual(source)
  })

  it('is deterministic for a given seed', () => {
    const a = shuffle(mulberry32(123), [1, 2, 3, 4, 5])
    const b = shuffle(mulberry32(123), [1, 2, 3, 4, 5])
    expect(a).toEqual(b)
  })
})

describe('pickN', () => {
  it('returns exactly N unique items', () => {
    const result = pickN(mulberry32(42), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5)
    expect(result).toHaveLength(5)
    expect(new Set(result).size).toBe(5)
  })
})

describe('gaussian', () => {
  it('produces values centred near zero with std dev close to 1', () => {
    const rng = mulberry32(2024)
    const samples = Array.from({ length: 5000 }, () => gaussian(rng))
    const mean = samples.reduce((a, b) => a + b, 0) / samples.length
    const variance = samples.reduce((acc, x) => acc + (x - mean) ** 2, 0) / samples.length
    expect(Math.abs(mean)).toBeLessThan(0.1)
    expect(Math.abs(Math.sqrt(variance) - 1)).toBeLessThan(0.1)
  })
})
