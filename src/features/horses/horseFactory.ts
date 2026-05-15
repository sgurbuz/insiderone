import type { Horse, DistancePreference, EffortStyle } from './types'
import { mulberry32, randomFloat, randomInt, shuffle } from '@/lib/prng'
import { silkColorByIndex } from '@/lib/color'
import { PHYSICS, RACE_CONFIG } from '@/config/raceConfig'

const HORSE_NAMES: ReadonlyArray<string> = Object.freeze([
  'Ada Lovelace',
  'Grace Hopper',
  'Margaret Hamilton',
  'Joan Clarke',
  'Hedy Lamarr',
  'Katherine Johnson',
  'Dorothy Vaughan',
  'Mary Jackson',
  'Annie Easley',
  'Jean Bartik',
  'Frances Allen',
  'Karen Spärck Jones',
  'Radia Perlman',
  'Barbara Liskov',
  'Lynn Conway',
  'Sophie Wilson',
  'Stephanie Shirley',
  'Limor Fried',
  'Audrey Tang',
  'Adele Goldberg',
])

const PREFERENCE_DISTRIBUTION: ReadonlyArray<DistancePreference> = Object.freeze([
  'sprinter',
  'sprinter',
  'sprinter',
  'sprinter',
  'sprinter',
  'sprinter',
  'sprinter',
  'miler',
  'miler',
  'miler',
  'miler',
  'miler',
  'miler',
  'stayer',
  'stayer',
  'stayer',
  'stayer',
  'stayer',
  'stayer',
  'stayer',
])

const EFFORT_DISTRIBUTION: ReadonlyArray<EffortStyle> = Object.freeze([
  'front',
  'front',
  'front',
  'front',
  'front',
  'front',
  'even',
  'even',
  'even',
  'even',
  'even',
  'even',
  'even',
  'even',
  'closer',
  'closer',
  'closer',
  'closer',
  'closer',
  'closer',
])

function lerp(min: number, max: number, t: number): number {
  return min + (max - min) * t
}

export function generateHorses(seed: number): Horse[] {
  const rng = mulberry32(seed)
  const preferences = shuffle(rng, PREFERENCE_DISTRIBUTION)
  const efforts = shuffle(rng, EFFORT_DISTRIBUTION)
  const total = Math.min(HORSE_NAMES.length, RACE_CONFIG.totalHorses)

  const horses: Horse[] = []
  for (let i = 0; i < total; i++) {
    const name = HORSE_NAMES[i]
    const preference = preferences[i]
    const effortStyle = efforts[i]
    if (!name || !preference || !effortStyle) continue

    const conditionScore = randomInt(
      rng,
      RACE_CONFIG.conditionRange.min,
      RACE_CONFIG.conditionRange.max,
    )
    const conditionT =
      (conditionScore - RACE_CONFIG.conditionRange.min) /
      (RACE_CONFIG.conditionRange.max - RACE_CONFIG.conditionRange.min)

    const conditionStamina = lerp(
      PHYSICS.staminaMultiplierMin,
      PHYSICS.staminaMultiplierMax,
      conditionT,
    )
    const jitter = randomFloat(rng, -0.04, 0.04)
    const staminaMultiplier = Math.min(
      PHYSICS.staminaMultiplierMax,
      Math.max(PHYSICS.staminaMultiplierMin, conditionStamina + jitter),
    )

    horses.push({
      id: i + 1,
      name,
      silkColor: silkColorByIndex(i),
      conditionScore,
      topSpeed: lerp(PHYSICS.topSpeedMin, PHYSICS.topSpeedMax, conditionT),
      acceleration: lerp(PHYSICS.accelerationMin, PHYSICS.accelerationMax, conditionT),
      staminaMultiplier,
      preference,
      effortStyle,
    })
  }
  return horses
}
