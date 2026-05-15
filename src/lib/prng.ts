export type PRNG = () => number

export function mulberry32(seed: number): PRNG {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296
  }
}

export function randomInt(rng: PRNG, minInclusive: number, maxInclusive: number): number {
  return Math.floor(rng() * (maxInclusive - minInclusive + 1)) + minInclusive
}

export function randomFloat(rng: PRNG, min: number, max: number): number {
  return rng() * (max - min) + min
}

export function shuffle<T>(rng: PRNG, source: ReadonlyArray<T>): T[] {
  const result = source.slice()
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const a = result[i]
    const b = result[j]
    if (a !== undefined && b !== undefined) {
      result[i] = b
      result[j] = a
    }
  }
  return result
}

export function pickN<T>(rng: PRNG, source: ReadonlyArray<T>, count: number): T[] {
  return shuffle(rng, source).slice(0, count)
}

export function gaussian(rng: PRNG): number {
  const u = Math.max(rng(), Number.EPSILON)
  const v = rng()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}
