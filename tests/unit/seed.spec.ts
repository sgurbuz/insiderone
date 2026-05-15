import { describe, it, expect } from 'vitest'
import { clampSeed, deriveSeed, readSeedFromHash, writeSeedToHash } from '@/lib/seed'

describe('clampSeed', () => {
  it('returns a positive integer for negative or zero input', () => {
    expect(clampSeed(0)).toBeGreaterThan(0)
    expect(clampSeed(-99)).toBeGreaterThan(0)
  })

  it('returns a positive integer for non-finite input', () => {
    expect(clampSeed(Number.NaN)).toBeGreaterThan(0)
    expect(clampSeed(Number.POSITIVE_INFINITY)).toBeGreaterThan(0)
  })

  it('keeps small positive integers as-is', () => {
    expect(clampSeed(42)).toBe(42)
  })
})

describe('readSeedFromHash', () => {
  it('reads the seed parameter when present', () => {
    expect(readSeedFromHash('#s=42')).toBe(42)
  })

  it('returns null when the hash is missing or empty', () => {
    expect(readSeedFromHash('')).toBeNull()
    expect(readSeedFromHash('#other=1')).toBeNull()
  })
})

describe('writeSeedToHash', () => {
  it('round-trips through readSeedFromHash', () => {
    const next = writeSeedToHash('', 1234)
    expect(readSeedFromHash(next)).toBe(1234)
  })

  it('preserves other hash parameters', () => {
    const next = writeSeedToHash('#view=race', 17)
    expect(next).toContain('view=race')
    expect(next).toContain('s=17')
  })
})

describe('deriveSeed', () => {
  it('produces non-zero results', () => {
    expect(deriveSeed(1, 1)).not.toBe(0)
  })

  it('is stable for identical inputs', () => {
    expect(deriveSeed(42, 7)).toBe(deriveSeed(42, 7))
  })

  it('diverges with different salts', () => {
    expect(deriveSeed(42, 1)).not.toBe(deriveSeed(42, 2))
  })
})
