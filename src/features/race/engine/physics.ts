import type { Horse, EffortStyle } from '@/features/horses/types'
import {
  EFFORT_AMPLITUDE,
  EFFORT_FLOOR,
  EFFORT_PEAK,
  EFFORT_SIGMA,
  PHYSICS,
  PREFERENCE_CENTRES,
  PREFERENCE_SIGMA,
} from '@/config/raceConfig'

export function preferenceMultiplier(distance: number, preference: Horse['preference']): number {
  const centre = PREFERENCE_CENTRES[preference]
  const delta = distance - centre
  const exponent = -(delta * delta) / (2 * PREFERENCE_SIGMA * PREFERENCE_SIGMA)
  return 0.88 + 0.18 * Math.exp(exponent)
}

export function effortMultiplier(progress: number, style: EffortStyle): number {
  const clamped = Math.min(1, Math.max(0, progress))
  const peak = EFFORT_PEAK[style]
  const delta = clamped - peak
  const bell = Math.exp(-(delta * delta) / (2 * EFFORT_SIGMA * EFFORT_SIGMA))
  return EFFORT_FLOOR + EFFORT_AMPLITUDE * bell
}

export function fatigueFactor(staminaUsed: number, horse: Horse, distance: number): number {
  const cap = horse.staminaMultiplier * distance
  if (cap <= 0) return 0
  return Math.min(1, Math.max(0, staminaUsed / cap))
}

export function effectiveTopSpeed(
  horse: Horse,
  distance: number,
  staminaUsed: number,
  progress: number = 0,
): number {
  const fatigue = fatigueFactor(staminaUsed, horse, distance)
  const suitability = preferenceMultiplier(distance, horse.preference)
  const effort = effortMultiplier(progress, horse.effortStyle)
  return horse.topSpeed * suitability * effort * (1 - PHYSICS.fatigueSpeedPenalty * fatigue)
}

export function integrateVelocity(
  currentVelocity: number,
  effectiveTop: number,
  dt: number,
  noise: number,
): number {
  const next = currentVelocity + ((effectiveTop - currentVelocity) * dt) / PHYSICS.accelerationTau
  const withNoise = next + noise * PHYSICS.noiseStdDev * dt
  return Math.max(0, withNoise)
}

export function staminaIncrement(velocity: number, dt: number): number {
  return PHYSICS.staminaBurnCoefficient * Math.pow(velocity, PHYSICS.staminaCostExponent) * dt
}

export function integratePosition(currentPosition: number, velocity: number, dt: number): number {
  return currentPosition + velocity * dt
}
