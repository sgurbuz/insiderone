import { describe, it, expect } from 'vitest'
import {
  formatDistance,
  formatOrdinal,
  formatRaceTime,
  formatRaceTimeAccessible,
  initialsFor,
} from '@/lib/format'

describe('formatRaceTime', () => {
  it('formats sub-minute times', () => {
    expect(formatRaceTime(58.42)).toBe('00:58.42')
  })

  it('formats minute-plus times', () => {
    expect(formatRaceTime(125.78)).toBe('02:05.78')
  })

  it('falls back to em-dash for invalid input', () => {
    expect(formatRaceTime(Number.POSITIVE_INFINITY)).toBe('—')
    expect(formatRaceTime(-5)).toBe('—')
  })
})

describe('formatRaceTimeAccessible', () => {
  it('reads as natural English', () => {
    expect(formatRaceTimeAccessible(75.5)).toMatch(/1 minute/)
  })

  it('omits the minute clause for sub-minute times', () => {
    expect(formatRaceTimeAccessible(45)).not.toMatch(/minute/)
  })
})

describe('formatDistance', () => {
  it('groups thousands with a locale separator', () => {
    expect(formatDistance(1200)).toBe('1,200 m')
    expect(formatDistance(2200)).toBe('2,200 m')
  })
})

describe('initialsFor', () => {
  it.each([
    ['Ada Lovelace', 'AL'],
    ['Karen Spärck Jones', 'KS'],
    ['Madonna', 'M'],
    ['  Hedy   Lamarr  ', 'HL'],
  ])('extracts initials from %s', (input, expected) => {
    expect(initialsFor(input)).toBe(expected)
  })

  it('honours a custom max parameter', () => {
    expect(initialsFor('Karen Spärck Jones', 3)).toBe('KSJ')
  })
})

describe('formatOrdinal', () => {
  it.each([
    [1, '1st'],
    [2, '2nd'],
    [3, '3rd'],
    [4, '4th'],
    [11, '11th'],
    [12, '12th'],
    [13, '13th'],
    [21, '21st'],
    [22, '22nd'],
    [23, '23rd'],
  ])('renders %i as %s', (input, expected) => {
    expect(formatOrdinal(input)).toBe(expected)
  })
})
