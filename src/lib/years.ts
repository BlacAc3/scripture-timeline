import type { Range } from '../data/types'
import { eras } from '../data/eras'

/** -586 → "586 BC", 52 → "AD 52" */
export function fmtYear(y: number): string {
  return y < 0 ? `${-y} BC` : `AD ${y}`
}

/** Formats a range compactly: "1000–930 BC", "AD 50–60", "4 BC – AD 30", "AD 325". */
export function fmtRange(r: Range, approx = false): string {
  const c = approx ? 'c. ' : ''
  if (r.from === r.to) return c + fmtYear(r.from)
  if (r.from < 0 && r.to < 0) return `${c}${-r.from}–${-r.to} BC`
  if (r.from > 0 && r.to > 0) return `${c}AD ${r.from}–${r.to}`
  return `${c}${fmtYear(r.from)} – ${fmtYear(r.to)}`
}

export const mid = (r: Range) => Math.round((r.from + r.to) / 2)

export function eraAt(year: number) {
  return eras.find((e) => year >= e.range.from && year < e.range.to) ?? (year < eras[0].range.from ? eras[0] : eras[eras.length - 1])
}

/**
 * Piecewise timeline scale. Eras differ hugely in length (600 years vs 70), so each era gets a width
 * proportional to √duration; inside an era, time is linear. Readers are told the scale is compressed.
 */
const weights = eras.map((e) => Math.sqrt(e.range.to - e.range.from))
const total = weights.reduce((a, b) => a + b, 0)
const starts: number[] = []
weights.reduce((acc, w, i) => ((starts[i] = acc / total), acc + w), 0)
export const eraSpan = eras.map((e, i) => ({ era: e, x0: starts[i], x1: starts[i] + weights[i] / total }))

export function yearToX(y: number): number {
  const i = eras.indexOf(eraAt(y))
  const { x0, x1, era } = eraSpan[i]
  const t = Math.min(1, Math.max(0, (y - era.range.from) / (era.range.to - era.range.from)))
  return x0 + t * (x1 - x0)
}

export function xToYear(x: number): number {
  const s = eraSpan.find((s) => x >= s.x0 && x < s.x1) ?? eraSpan[x <= 0 ? 0 : eraSpan.length - 1]
  const t = Math.min(1, Math.max(0, (x - s.x0) / (s.x1 - s.x0)))
  return Math.round(s.era.range.from + t * (s.era.range.to - s.era.range.from))
}
