import { useEffect } from 'react'
import { Link, useLocation } from 'react-router'
import { ExternalLink } from 'lucide-react'
import { sources } from '../data/sources'
import type { SourceKind } from '../data/types'
import { citations } from '../lib/data'
import { CONFIDENCE, ConfBadge } from './Confidence'
import { KIND_LABEL } from './Sources'

const ORDER: SourceKind[] = ['primary', 'museum', 'scholarship', 'reference']

export default function SourcesPage() {
  const loc = useLocation()
  useEffect(() => {
    if (loc.hash) document.querySelector(loc.hash)?.scrollIntoView({ block: 'center' })
  }, [loc.hash])
  const all = Object.values(sources)
  return (
    <div className="page">
      <header className="page-head">
        <h1>Sources &amp; method</h1>
        <p>Every event, book, writing and artifact in this guide cites at least one source. A build-time check refuses to publish the site if any claim is missing a source or any Scripture reference fails to resolve.</p>
      </header>

      <section className="method">
        <div className="method-card">
          <h2>How sure is each claim?</h2>
          <ul className="conf-legend">
            {(Object.keys(CONFIDENCE) as (keyof typeof CONFIDENCE)[]).map((c) => (
              <li key={c}>
                <ConfBadge c={c} /> {CONFIDENCE[c].help}
              </li>
            ))}
          </ul>
        </div>
        <div className="method-card">
          <h2>Two ways of dating</h2>
          <p>
            <strong>Traditional</strong> dates follow Jewish and Christian tradition and the Bible’s own internal chronology. For example, Moses wrote the Torah, and Daniel wrote in the 6th century BC.
          </p>
          <p>
            <strong>Scholarly</strong> dates follow mainstream academic research, which often finds later editing or authorship (for example, Daniel in its final form about 165 BC). Switch views with the toggle at the top. Both are shown on every book card.
          </p>
        </div>
        <div className="method-card">
          <h2>Bible text</h2>
          <p>
            The <strong>World English Bible</strong> and the <strong>King James Version</strong> are public domain and bundled in full (31,102 verses). The <strong>NIV</strong> is © Biblica, Inc. and is shown live only when an API.Bible key is configured. Otherwise it links to BibleGateway.
          </p>
          <p>Quotations from the early church use public-domain 19th-century translations (Ante-Nicene and Nicene &amp; Post-Nicene Fathers; Whiston’s Josephus) and are quoted word for word from the linked editions.</p>
        </div>
      </section>

      {ORDER.map((k) => (
        <section key={k} className="biblio">
          <h2>{KIND_LABEL[k]}s</h2>
          <ul>
            {all
              .filter((s) => s.kind === k)
              .sort((a, b) => a.title.localeCompare(b.title))
              .map((s) => {
                const by = citations[s.id] ?? []
                return (
                  <li key={s.id} id={`src-${s.id}`} className={loc.hash === `#src-${s.id}` ? 'is-focus' : ''}>
                    <div className="biblio-title">
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noreferrer noopener">
                          {s.title} <ExternalLink size={12} aria-label="(opens in new tab)" />
                        </a>
                      ) : (
                        s.title
                      )}
                    </div>
                    {(s.author || s.publisher) && <div className="biblio-meta">{[s.author, s.publisher].filter(Boolean).join(' · ')}</div>}
                    {by.length > 0 && (
                      <details className="biblio-cited">
                        <summary>Cited by {by.length}</summary>
                        <ul>
                          {by.map((c, i) => (
                            <li key={i}>
                              <Link to={c.to}>{c.label}</Link>
                            </li>
                          ))}
                        </ul>
                      </details>
                    )}
                  </li>
                )
              })}
          </ul>
        </section>
      ))}
      <p className="fine">Map outlines: Natural Earth (public domain). 3D artifacts are simplified illustrations, not scans.</p>
    </div>
  )
}
