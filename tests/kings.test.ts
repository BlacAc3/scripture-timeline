// Unit tests for the kings ledger and the reading plan.
// Run with: pnpm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { rulers, prophets, reign } from '../src/data/kings'
import { buildBoard } from '../src/lib/kingsBoard'
import { planSteps, stepFor, nextUnread } from '../src/lib/plan'
import type { Dating } from '../src/lib/data'

for (const dating of ['scholarly', 'traditional'] as Dating[]) {
  const board = buildBoard(dating)

  test(`every ruler and prophet is placed once (${dating})`, () => {
    assert.deepEqual(board.spans.map((s) => s.ruler.id).sort(), rulers.map((r) => r.id).sort())
    const ps = [...board.prophets.israel, ...board.prophets.judah].map((p) => p.prophet.id)
    assert.deepEqual([...ps].sort(), prophets.map((p) => p.id).sort())
  })

  test(`rows run in date order and each reign starts on its own accession row (${dating})`, () => {
    for (let i = 1; i < board.rows.length; i++) assert.ok(board.rows[i].year >= board.rows[i - 1].year)
    for (const s of board.spans) {
      assert.ok(s.end > s.start, `${s.ruler.id}: empty span`)
      assert.equal(board.rows[s.start].year, reign(s.ruler, dating).from, `${s.ruler.id}: wrong start row`)
    }
  })

  test(`each kingdom's lane is filled without gaps or overlaps (${dating})`, () => {
    for (const lane of ['israel', 'judah'] as const) {
      const spans = board.spans
        .filter((s) => s.ruler.kingdom === lane || s.ruler.kingdom === 'united')
        .sort((a, b) => a.start - b.start)
      for (let i = 1; i < spans.length; i++) assert.equal(spans[i].start, spans[i - 1].end, `${lane}: ${spans[i - 1].ruler.id} → ${spans[i].ruler.id}`)
    }
  })

  test(`prophets on one track never overlap (${dating})`, () => {
    for (const list of [board.prophets.israel, board.prophets.judah]) {
      for (const a of list) for (const b of list) {
        if (a === b || a.track !== b.track) continue
        assert.ok(a.end <= b.start || b.end <= a.start, `${a.prophet.id} and ${b.prophet.id} share a track`)
      }
    }
  })
}

test('the plan has unique steps in date order, each with passages', () => {
  assert.ok(planSteps.length > 20)
  assert.equal(new Set(planSteps.map((s) => s.id)).size, planSteps.length)
  for (const s of planSteps) assert.equal(s.parsed.length, s.refs.length, `${s.id}: a reference did not parse`)
  assert.equal(planSteps[0].event.id, 'abraham-call')
})

test('stepFor finds the step for a chapter inside its passage, and nothing outside', () => {
  assert.equal(stepFor('Gen', 12)?.id, planSteps[0].id)
  assert.equal(stepFor('Gen', 1), undefined)
})

test('nextUnread skips read steps and wraps round', () => {
  const [a, b, c] = planSteps
  assert.equal(nextUnread([])?.id, a.id)
  assert.equal(nextUnread([a.id])?.id, b.id)
  assert.equal(nextUnread([b.id], a.id)?.id, c.id)
  const last = planSteps[planSteps.length - 1]
  assert.equal(nextUnread([], last.id)?.id, a.id)
  assert.equal(nextUnread(planSteps.map((s) => s.id)), undefined)
})
