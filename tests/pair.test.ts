// Unit tests for how an era's books, writings and artifacts are placed beside its events.
// Run with: pnpm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { eras } from '../src/data/eras'
import { pairEra } from '../src/lib/pair'
import { activeEventId } from '../src/lib/events'
import { booksWrittenIn, bookDate, evidenceIn, writingsIn, type Dating } from '../src/lib/data'

const datings: Dating[] = ['scholarly', 'traditional']
const mid = (r: { from: number; to: number }) => (r.from + r.to) / 2

for (const dating of datings) {
  test(`every item is placed exactly once (${dating})`, () => {
    for (const era of eras) {
      if (!era.events.length) continue
      const placed = [...pairEra(era, dating).values()].flat().map((n) => n.key)
      const expected = [
        ...booksWrittenIn(era.id, dating).map((b) => `book:${b.id}`),
        ...writingsIn(era.id).map((w) => `writing:${w.id}`),
        ...evidenceIn(era.id).map((x) => `evidence:${x.id}`),
      ]
      assert.equal(new Set(placed).size, placed.length, `${era.id}: an item was placed twice`)
      assert.deepEqual([...placed].sort(), [...expected].sort(), `${era.id}: placed set differs`)
    }
  })

  test(`books sit beside the event nearest to when they were written (${dating})`, () => {
    for (const era of eras) {
      const pairs = pairEra(era, dating)
      for (const [eventId, notes] of pairs) {
        const ev = era.events.find((e) => e.id === eventId)!
        for (const n of notes) {
          if (n.kind !== 'book') continue
          const d = bookDate(n.item, dating)
          const gap = (e: (typeof era.events)[number]) => Math.max(0, d.from - e.date.to, e.date.from - d.to)
          const best = Math.min(...era.events.map(gap))
          assert.equal(gap(ev), best, `${era.id}: ${n.item.id} is not beside the nearest event`)
        }
      }
    }
  })

  test(`pairing is deterministic (${dating})`, () => {
    for (const era of eras) {
      const a = [...pairEra(era, dating)].map(([k, v]) => [k, v.map((n) => n.key)])
      const b = [...pairEra(era, dating)].map(([k, v]) => [k, v.map((n) => n.key)])
      assert.deepEqual(a, b)
    }
  })
}

test('the active event contains the year, or is the nearest one', () => {
  for (const era of eras) {
    for (const ev of era.events) {
      const y = Math.round(mid(ev.date))
      const id = activeEventId(era, y)
      const got = era.events.find((e) => e.id === id)!
      assert.ok(got.date.from <= y && y <= got.date.to, `${era.id}: year ${y} gave ${id}`)
    }
  }
})
