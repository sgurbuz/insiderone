import type { Horse } from '@/features/horses/types'
import type { ProgramRound } from '@/features/race/types'
import { mulberry32, pickN } from '@/lib/prng'
import { deriveSeed } from '@/lib/seed'
import { RACE_CONFIG } from '@/config/raceConfig'

export function generateProgram(seed: number, horses: ReadonlyArray<Horse>): ProgramRound[] {
  const distances = RACE_CONFIG.roundDistances
  const horseIds = horses.map((h) => h.id)
  const horsesPerRound = Math.min(RACE_CONFIG.horsesPerRound, horseIds.length)

  return distances.map((distance, index) => {
    const rng = mulberry32(deriveSeed(seed, index + 1))
    const selected = pickN(rng, horseIds, horsesPerRound)
    return {
      index,
      distance,
      horseIds: Object.freeze(selected),
    } satisfies ProgramRound
  })
}
