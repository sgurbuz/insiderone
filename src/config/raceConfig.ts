export const RACE_CONFIG = Object.freeze({
  totalHorses: 20,
  horsesPerRound: 10,
  roundDistances: Object.freeze([1200, 1400, 1600, 1800, 2000, 2200]),
  conditionRange: Object.freeze({ min: 1, max: 100 }),
  tickDt: 1 / 60,
  simulationSpeed: 5,
  telemetrySampleEveryTicks: 4,
  telemetryRingBufferSize: 256,
  reducedMotionSettleMs: 320,
})

export const PHYSICS = Object.freeze({
  topSpeedMin: 14,
  topSpeedMax: 21,
  accelerationMin: 2.5,
  accelerationMax: 4.5,
  accelerationTau: 1.6,
  staminaMultiplierMin: 0.85,
  staminaMultiplierMax: 1.15,
  staminaCostExponent: 2.2,
  staminaBurnCoefficient: 2e-2,
  fatigueSpeedPenalty: 0.15,
  noiseStdDev: 0.18,
  initialVelocity: 0,
})

export const PREFERENCE_CENTRES = Object.freeze({
  sprinter: 1300,
  miler: 1700,
  stayer: 2100,
})

export const PREFERENCE_SIGMA = 360

export const EFFORT_PEAK = Object.freeze({
  front: 0.22,
  even: 0.5,
  closer: 0.78,
})

export const EFFORT_SIGMA = 0.26
export const EFFORT_FLOOR = 0.96
export const EFFORT_AMPLITUDE = 0.1

export const ROUND_COUNT = RACE_CONFIG.roundDistances.length
