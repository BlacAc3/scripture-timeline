import { BookOpen, Crown, ListOrdered } from 'lucide-react'
import { Link } from 'react-router'
import { books, SECTIONS } from '../data/books'
import { writings } from '../data/writings'
import { eraById } from '../data/eras'
import { bookDate, bookEra } from '../lib/data'
import { fmtRange } from '../lib/years'
import { usePrefs } from '../store'
import { useGoEra, useReader } from '../lib/nav'
import { ConfBadge } from './Confidence'

export default function Library() {
  const dating = usePrefs((s) => s.dating)
  const goEra = useGoEra()
  const { open } = useReader()
  return (
    <div className="page">
      <header className="page-head">
        <h1>Library</h1>
        <p>
          All 66 books of the Bible, grouped as they appear in Protestant Bibles, plus the early writings that show how the church read them. Each shows when it was written ({dating} view). Choose a book to see its era, or read it directly.
        </p>
        <nav className="lib-more" aria-label="Other ways in">
          <Link className="link" to="/kings">
            <Crown size={15} aria-hidden /> Kings of Israel and Judah
          </Link>
          <Link className="link" to="/plan">
            <ListOrdered size={15} aria-hidden /> Read the story in historical order
          </Link>
        </nav>
      </header>
      {SECTIONS.map((sec) => (
        <section key={sec} className="lib-section">
          <h2>{sec}</h2>
          <ul className="lib-grid">
            {books
              .filter((b) => b.section === sec)
              .map((b) => {
                const era = eraById[bookEra(b, dating)]
                return (
                  <li key={b.id} className="lib-tile" style={{ '--c': era.color } as React.CSSProperties}>
                    <button className="lib-main" onClick={() => goEra(era.id, `book:${b.id}`)}>
                      <span className="lib-name">{b.name}</span>
                      <span className="lib-date">{fmtRange(bookDate(b, dating), true)}</span>
                      <span className="lib-era">{era.name}</span>
                    </button>
                    <button className="icon-btn lib-read" onClick={() => open(`${b.id} 1`)} aria-label={`Read ${b.name}`} title={`Read ${b.name}`}>
                      <BookOpen size={16} />
                    </button>
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
      <section className="lib-section">
        <h2>Beyond the Bible: early witnesses</h2>
        <ul className="lib-grid lib-grid-wide">
          {[...writings]
            .sort((a, b) => a.date.from - b.date.from)
            .map((w) => {
              const era = eraById[w.era]
              return (
                <li key={w.id} className="lib-tile" style={{ '--c': era.color } as React.CSSProperties}>
                  <button className="lib-main" onClick={() => goEra(w.era, `writing:${w.id}`)}>
                    <span className="lib-name">{w.title}</span>
                    <span className="lib-date">
                      {fmtRange(w.date, true)} · {w.kind}
                    </span>
                    <span className="lib-era">
                      <ConfBadge c={w.confidence} />
                    </span>
                  </button>
                </li>
              )
            })}
        </ul>
      </section>
    </div>
  )
}
