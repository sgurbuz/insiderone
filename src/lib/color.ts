export type Rgb = readonly [number, number, number]

export const SILK_PALETTE: ReadonlyArray<string> = Object.freeze([
  '#C8102E',
  '#1E478F',
  '#1F5D3A',
  '#B57A00',
  '#6A1B9A',
  '#00897B',
  '#D81B60',
  '#D84315',
  '#283593',
  '#33691E',
  '#5D4037',
  '#0277BD',
  '#C2185B',
  '#827717',
  '#4527A0',
  '#2E7D32',
  '#BF360C',
  '#00838F',
  '#7B1FA2',
  '#3E2723',
])

export function silkColorByIndex(index: number): string {
  const length = SILK_PALETTE.length
  const safeIndex = ((index % length) + length) % length
  const color = SILK_PALETTE[safeIndex]
  if (!color) throw new Error(`silk palette missing index ${String(safeIndex)}`)
  return color
}

export function hexToRgb(hex: string): Rgb {
  const normalised = hex.replace('#', '')
  if (normalised.length !== 6) {
    throw new Error(`expected 6-digit hex, got "${hex}"`)
  }
  const r = Number.parseInt(normalised.slice(0, 2), 16)
  const g = Number.parseInt(normalised.slice(2, 4), 16)
  const b = Number.parseInt(normalised.slice(4, 6), 16)
  return [r, g, b]
}

function srgbToLinear(channel: number): number {
  const normalised = channel / 255
  return normalised <= 0.03928 ? normalised / 12.92 : Math.pow((normalised + 0.055) / 1.055, 2.4)
}

export function relativeLuminance(rgb: Rgb): number {
  const [r, g, b] = rgb
  return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b)
}

export function contrastRatio(a: Rgb, b: Rgb): number {
  const la = relativeLuminance(a)
  const lb = relativeLuminance(b)
  const lighter = Math.max(la, lb)
  const darker = Math.min(la, lb)
  return (lighter + 0.05) / (darker + 0.05)
}

export function contrastBetweenHex(a: string, b: string): number {
  return contrastRatio(hexToRgb(a), hexToRgb(b))
}

export function meetsWcag(level: 'AA' | 'AAA', size: 'normal' | 'large', ratio: number): boolean {
  if (level === 'AAA') {
    return size === 'large' ? ratio >= 4.5 : ratio >= 7
  }
  return size === 'large' ? ratio >= 3 : ratio >= 4.5
}

export function mostReadableInk(background: string): string {
  const lum = relativeLuminance(hexToRgb(background))
  return lum > 0.5 ? 'var(--ink-inverted)' : 'var(--ink-broadcast)'
}
