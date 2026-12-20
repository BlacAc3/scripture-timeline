import { eras } from '../data/eras'
import type { Era, HistEvent } from '../data/types'
import { parseRef, type Ref } from '../bible/refs'

/**
 * "Read the story in historical order": the timeline's own events, from Abraham to the end of
 * the apostolic age, each with the passages that tell it. Nothing here is new content; the plan
 * is derived from the era data, so it stays in step with the timeline and its sources.
 */
export interface PlanStep {
  id: string
  era: Era
  event: HistEvent
  refs: string[]
  parsed: Ref[]
}

const LAST_ERA = 'apostolic'

export const planSteps: PlanStep[] = (() => {
  const out: PlanStep[] = []
  for (const era of eras) {
    for (const event of [...era.events].sort((a, b) => a.date.from - b.date.from)) {
      if (!event.refs.length) continue
      out.push({ id: `${era.id}/${event.id}`, era, event, refs: event.refs, parsed: event.refs.map((r) => parseRef(r)!).filter(Boolean) })
    }
    if (era.id === LAST_ERA) break
  }
  return out
})()

/** The plan step whose passages include this book and chapter (the first, if several do). */
export function stepFor(book: string, chapter: number): PlanStep | undefined {
  return planSteps.find((s) => s.parsed.some((r) => r.book === book && chapter >= r.chapter && chapter <= r.endChapter))
}

/** The first step not yet read, after `from` if given (wrapping round to the start). */
export function nextUnread(done: string[], from?: string): PlanStep | undefined {
  const i = from ? planSteps.findIndex((s) => s.id === from) : -1
  const order = [...planSteps.slice(i + 1), ...planSteps.slice(0, i + 1)]
  return order.find((s) => !done.includes(s.id))
}
