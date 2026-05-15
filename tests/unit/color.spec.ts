import { describe, it, expect } from 'vitest'
import {
  SILK_PALETTE,
  contrastBetweenHex,
  contrastRatio,
  hexToRgb,
  meetsWcag,
  relativeLuminance,
  silkColorByIndex,
} from '@/lib/color'

describe('silk palette', () => {
  it('contains exactly twenty colours', () => {
    expect(SILK_PALETTE).toHaveLength(20)
  })

  it('only contains uppercase six-digit hex codes', () => {
    for (const colour of SILK_PALETTE) {
      expect(colour).toMatch(/^#[0-9A-F]{6}$/)
    }
  })

  it('returns unique colours for the first twenty indices', () => {
    const colours = Array.from({ length: 20 }, (_, index) => silkColorByIndex(index))
    expect(new Set(colours).size).toBe(20)
  })

  it('wraps around for indices beyond the palette length', () => {
    expect(silkColorByIndex(20)).toBe(silkColorByIndex(0))
    expect(silkColorByIndex(-1)).toBe(silkColorByIndex(19))
  })
})

describe('hexToRgb', () => {
  it('parses six-digit hex correctly', () => {
    expect(hexToRgb('#FF8040')).toEqual([255, 128, 64])
  })

  it('rejects malformed input', () => {
    expect(() => hexToRgb('#FFF')).toThrow()
  })
})

describe('relativeLuminance', () => {
  it('returns 0 for black and 1 for white', () => {
    expect(relativeLuminance([0, 0, 0])).toBeCloseTo(0, 6)
    expect(relativeLuminance([255, 255, 255])).toBeCloseTo(1, 6)
  })
})

describe('contrast helpers', () => {
  it('reports maximum contrast between black and white', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 6)
  })

  it('inverts order without changing result', () => {
    const a = contrastBetweenHex('#000000', '#FFFFFF')
    const b = contrastBetweenHex('#FFFFFF', '#000000')
    expect(a).toBeCloseTo(b, 6)
  })

  it('classifies WCAG levels correctly', () => {
    expect(meetsWcag('AA', 'normal', 4.5)).toBe(true)
    expect(meetsWcag('AA', 'normal', 4.49)).toBe(false)
    expect(meetsWcag('AAA', 'normal', 7)).toBe(true)
    expect(meetsWcag('AAA', 'large', 3.5)).toBe(false)
  })
})

describe('silk colours against canvas backgrounds', () => {
  it('all silks meet 3:1 contrast against the light canvas', () => {
    for (const colour of SILK_PALETTE) {
      const ratio = contrastBetweenHex(colour, '#F7F4EE')
      expect(ratio).toBeGreaterThanOrEqual(3)
    }
  })
})
