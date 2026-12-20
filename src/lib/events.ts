import type { Era } from '../data/types'
import { mid } from './years'

/** The event the playhead is on: the one whose dates contain the year, else the nearest in time. */
export function activeEventId(era: Era, year: number | null): string | null {
  if (year === null || !era.events.length) return null
  const within = era.events.find((e) => year >= e.date.from && year <= e.date.to)
  if (within) return within.id
  return era.events.reduce((a, b) => (Math.abs(mid(b.date) - year) < Math.abs(mid(a.date) - year) ? b : a)).id
}
