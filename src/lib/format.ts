export function formatRaceTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '—'
  const totalHundredths = Math.round(seconds * 100)
  const mm = Math.floor(totalHundredths / 6000)
  const ss = Math.floor((totalHundredths % 6000) / 100)
  const hh = totalHundredths % 100
  const pad = (n: number, w = 2) => String(n).padStart(w, '0')
  return `${pad(mm)}:${pad(ss)}.${pad(hh)}`
}

export function formatRaceTimeAccessible(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return 'no time'
  const minutes = Math.floor(seconds / 60)
  const remaining = seconds - minutes * 60
  const parts: string[] = []
  if (minutes > 0) parts.push(`${minutes} minute${minutes === 1 ? '' : 's'}`)
  parts.push(`${remaining.toFixed(2)} seconds`)
  return parts.join(' ')
}

export function formatDistance(meters: number): string {
  return `${meters.toLocaleString('en-US')} m`
}

export function initialsFor(name: string, max = 2): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, max)
    .map((part) => part.charAt(0).toUpperCase())
    .join('')
}

export function formatOrdinal(position: number): string {
  if (!Number.isFinite(position) || position <= 0) return ''
  const lastTwo = position % 100
  if (lastTwo >= 11 && lastTwo <= 13) return `${position}th`
  switch (position % 10) {
    case 1:
      return `${position}st`
    case 2:
      return `${position}nd`
    case 3:
      return `${position}rd`
    default:
      return `${position}th`
  }
}
