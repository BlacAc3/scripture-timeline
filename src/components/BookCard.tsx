import { BookOpen } from 'lucide-react'
import type { Book } from '../data/types'
import { places } from '../data/places'
import { eraById } from '../data/eras'
import { usePrefs } from '../store'
import { bookDate, bookEra } from '../lib/data'
import { fmtRange } from '../lib/years'
import { useGoEra, useReader } from '../lib/nav'
import { ConfBadge } from './Confidence'
import { RefChip } from './RefChip'
import { Sources } from './Sources'
import { Collapsible } from './Collapsible'

/** `note`: a one-line margin note (name and date) that opens in place, used by the scroll layout. */
export function BookCard({ book: b, open, onToggle, scrollOnOpen, note }: { book: Book; open: boolean; onToggle: () => void; scrollOnOpen?: boolean; note?: boolean }) {
  const dating = usePrefs((s) => s.dating)
  const { open: read } = useReader()
  const date = bookDate(b, dating)
  const differs = b.dateScholarly.from !== b.dateTraditional.from || b.dateScholarly.to !== b.dateTraditional.to
  return (
    <Collapsible
      id={`book-${b.id}`}
      open={open}
      onToggle={onToggle}
      scrollOnOpen={scrollOnOpen}
      accent={b.testament === 'OT' ? 'var(--gold-500)' : 'var(--oxblood-500)'}
      className={note ? 'card-note' : ''}
      head={
        note ? (
          <NoteHead name={b.name} date={`written ${fmtRange(date, true)}`} c={b.confidence} />
        ) : (
        <>
          <div className="card-eyebrow">
            {b.testament === 'OT' ? 'Old Testament' : 'New Testament'} · {b.section}
          </div>
          <h3 className="card-title">{b.name}</h3>
          <div className="card-meta">
            <span>Written {fmtRange(date, true)}</span>
            <ConfBadge c={b.confidence} />
          </div>
        </>
        )
      }
    >
      {note && (
        <p className="note-eyebrow">
          {b.testament === 'OT' ? 'Old Testament' : 'New Testament'} · {b.section} <ConfBadge c={b.confidence} />
        </p>
      )}
      <p className="origin">{b.origin}</p>
      <dl className="facts">
        <div>
          <dt>Author</dt>
          <dd>
            {b.authorTraditional === b.authorScholarly ? (
              b.authorTraditional
            ) : (
              <>
                <span className={dating === 'traditional' ? 'is-active' : ''}>
                  <em>Tradition:</em> {b.authorTraditional}
                </span>
                <span className={dating === 'scholarly' ? 'is-active' : ''}>
                  <em>Scholarship:</em> {b.authorScholarly}
                </span>
              </>
            )}
          </dd>
        </div>
        <div>
          <dt>Date</dt>
          <dd>
            {differs ? (
              <>
                <span className={dating === 'traditional' ? 'is-active' : ''}>
                  <em>Traditional:</em> {fmtRange(b.dateTraditional, true)}
                </span>
                <span className={dating === 'scholarly' ? 'is-active' : ''}>
                  <em>Scholarly:</em> {fmtRange(b.dateScholarly, true)}
                </span>
              </>
            ) : (
              fmtRange(b.dateScholarly, true)
            )}
          </dd>
        </div>
        {b.place && places[b.place] && (
          <div>
            <dt>Written in</dt>
            <dd>{places[b.place].name}</dd>
          </div>
        )}
        <div>
          <dt>For</dt>
          <dd>{b.audience}</dd>
        </div>
      </dl>
      {b.keyChapters.length > 0 && (
        <div className="key-chapters">
          <h4>Key passages</h4>
          <ul>
            {b.keyChapters.map((k) => (
              <li key={k.ref}>
                <RefChip r={k.ref} />
                <span>{k.note}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <div className="card-actions">
        <button className="btn btn-primary" onClick={() => read(`${b.id} 1`)}>
          <BookOpen size={15} aria-hidden /> Read {b.name}
        </button>
        <Sources ids={b.sources} />
      </div>
      <p className="fine">Era placement follows {dating === 'scholarly' ? 'scholarly' : 'traditional'} dating ({eraById[bookEra(b, dating)]?.name}). Switch views in the top bar.</p>
    </Collapsible>
  )
}

/** Compact row for a book whose story is set in this era but which was written later. */
export function BookSetRow({ book: b }: { book: Book }) {
  const dating = usePrefs((s) => s.dating)
  const goEra = useGoEra()
  const { open } = useReader()
  const era = eraById[bookEra(b, dating)]
  return (
    <li className="set-row">
      <button className="set-row-name" onClick={() => open(`${b.id} 1`)} title={`Read ${b.name}`}>
        {b.name}
      </button>
      <span className="set-row-meta">
        written {fmtRange(bookDate(b, dating), true)} in{' '}
        <button className="link" onClick={() => goEra(era.id, `book:${b.id}`)}>
          <span className="era-dot" style={{ background: era.color }} aria-hidden />
          {era.name}
        </button>
      </span>
    </li>
  )
}

/** The one-line head of a margin note: name, date and a confidence dot. */
export function NoteHead({ name, date, c }: { name: string; date: string; c: Book['confidence'] }) {
  return (
    <span className="note-head">
      <span className="note-name">{name}</span>
      <span className="note-date">
        {date} <ConfBadge c={c} dot />
      </span>
    </span>
  )
}
