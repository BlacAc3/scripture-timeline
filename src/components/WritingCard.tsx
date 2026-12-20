import type { Writing } from '../data/types'
import { places } from '../data/places'
import { fmtRange } from '../lib/years'
import { ConfBadge } from './Confidence'
import { RefList } from './RefChip'
import { Sources } from './Sources'
import { Collapsible } from './Collapsible'
import { NoteHead } from './BookCard'

export function WritingCard({ w, open, onToggle, scrollOnOpen, note }: { w: Writing; open: boolean; onToggle: () => void; scrollOnOpen?: boolean; note?: boolean }) {
  return (
    <Collapsible
      id={`writing-${w.id}`}
      open={open}
      onToggle={onToggle}
      scrollOnOpen={scrollOnOpen}
      accent="var(--ink-500)"
      className={note ? 'card-note' : ''}
      head={
        note ? (
          <NoteHead name={w.title} date={fmtRange(w.date, true)} c={w.confidence} />
        ) : (
        <>
          <div className="card-eyebrow">{w.kind}</div>
          <h3 className="card-title">{w.title}</h3>
          <div className="card-meta">
            <span>{fmtRange(w.date, true)}</span>
            <ConfBadge c={w.confidence} />
          </div>
        </>
        )
      }
    >
      {note && (
        <p className="note-eyebrow">
          {w.kind} <ConfBadge c={w.confidence} />
        </p>
      )}
      <p className="byline">
        {w.author}
        {w.place && places[w.place] ? ` · ${places[w.place].name}` : ''}
      </p>
      <p className="origin">{w.summary}</p>
      <div className="callout">
        <strong>Why it matters for the Bible</strong>
        <p>{w.whyItMatters}</p>
      </div>
      <figure className="excerpt">
        <blockquote>“{w.excerpt.text}”</blockquote>
        <figcaption>
          {w.excerpt.cite} · <span className="fine">{w.excerpt.translation} (public domain)</span>
        </figcaption>
      </figure>
      <RefList refs={w.refs} label="Quotes or echoes" />
      <div className="card-actions">
        <Sources ids={w.sources} />
      </div>
    </Collapsible>
  )
}
