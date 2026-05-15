import { formatRaceTimeAccessible } from './format'

export function phraseRoundStart(roundNumber: number, distanceMeters: number): string {
  return `Round ${roundNumber}, ${distanceMeters} metres, starting.`
}

export function phraseRoundPaused(roundNumber: number): string {
  return `Round ${roundNumber} paused.`
}

export function phraseRoundResumed(roundNumber: number): string {
  return `Round ${roundNumber} resumed.`
}

export interface FinishedHorseSummary {
  name: string
  time: number
}

export function phraseRoundFinished(
  roundNumber: number,
  podium: ReadonlyArray<FinishedHorseSummary>,
): string {
  if (podium.length === 0) return `Round ${roundNumber} finished.`
  const first = podium[0]
  if (!first) return `Round ${roundNumber} finished.`
  const head = `Round ${roundNumber} finished. Winner: ${first.name}, ${formatRaceTimeAccessible(first.time)}.`
  if (podium.length === 1) return head
  const seats = ['second', 'third']
  const tail = podium
    .slice(1, 3)
    .map((entry, index) => {
      const place = seats[index] ?? `position ${index + 2}`
      return `${place}: ${entry.name}.`
    })
    .join(' ')
  return `${head} ${tail}`
}

export function phraseProgramReady(roundCount: number): string {
  return `Program generated. ${roundCount} rounds queued. Press space to start.`
}

export function phraseSeedShared(seed: number): string {
  return `Seed set to ${seed}. Identical races will replay.`
}
