const SEED_KEY = 's'
const SEED_MAX = 0xffff_ffff

export function clampSeed(value: number): number {
  if (!Number.isFinite(value)) return defaultSeed()
  const truncated = Math.trunc(value)
  if (truncated <= 0) return defaultSeed()
  return truncated % (SEED_MAX + 1)
}

export function defaultSeed(): number {
  return Math.floor(Math.random() * SEED_MAX) + 1
}

export function readSeedFromHash(hash: string): number | null {
  if (!hash) return null
  const trimmed = hash.startsWith('#') ? hash.slice(1) : hash
  const params = new URLSearchParams(trimmed)
  const raw = params.get(SEED_KEY)
  if (!raw) return null
  const parsed = Number.parseInt(raw, 10)
  return Number.isFinite(parsed) ? clampSeed(parsed) : null
}

export function writeSeedToHash(hash: string, seed: number): string {
  const trimmed = hash.startsWith('#') ? hash.slice(1) : hash
  const params = new URLSearchParams(trimmed)
  params.set(SEED_KEY, String(clampSeed(seed)))
  return `#${params.toString()}`
}

export function deriveSeed(parentSeed: number, salt: number): number {
  const combined = ((parentSeed >>> 0) ^ Math.imul(salt | 0, 0x9e3779b9)) >>> 0
  return combined === 0 ? 1 : combined
}
