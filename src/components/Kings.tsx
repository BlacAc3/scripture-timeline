import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { X, Landmark } from 'lucide-react'
import { anchors, rulerById, prophets, KING_SOURCES, CHRONOLOGY_NAME, reign, prophetSpan, type Ruler, type Prophet } from '../data/kings'
import { evidence } from '../data/evidence'
import { eraById } from '../data/eras'
import { buildBoard } from '../lib/kingsBoard'
import { fmtRange, fmtYear } from '../lib/years'
import { useGoEra } from '../lib/nav'
import { usePrefs, reducedMotion } from '../store'
import { RefChip } from './RefChip'
import { Sources } from './Sources'

const KINGDOM = { united: 'United kingdom', israel: 'Israel (north)', judah: 'Judah (south)' } as const
const years = (r: { from: number; to: number }) => {
  const n = r.to - r.from
  return n < 1 ? 'under a year' : `${n} year${n === 1 ? '' : 's'}`
}

/** The kings of Israel and Judah as two parallel lanes, with the prophets beside them. */
export default function Kings() {
  const dating = usePrefs((s) => s.dating)
  const setDating = usePrefs((s) => s.setDating)
  const [params, setParams] = useSearchParams()
  const sel = params.get('sel')
  const board = useMemo(() => buildBoard(dating), [dating])
  const select = (id: string | null) =>
    setParams(
      (p) => {
        if (id && p.get('sel') !== id) p.set('sel', id)
        else p.delete('sel')
        return p
      },
      { replace: true },
    )

  const nI = board.tracks.israel
  const nJ = board.tracks.judah
  const colIsrael = 2 + nI
  const colJudah = 3 + nI
  // rows are roughly to scale: long reigns get room, short ones a readable minimum
  const rowsTpl = board.rows.map((r) => `minmax(2.75rem, ${Math.max(2.75, r.gap * 0.19).toFixed(2)}rem)`).join(' ')

  const scrollToAnchor = (id: string) =>
    document.getElementById(`rec-${id}`)?.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' })

  return (
    <div className="page kings-page">
      <header className="page-head">
        <h1>Kings of Israel and Judah</h1>
        <p>
          After Solomon the kingdom split in two. The books of Kings tell the two lines side by side, dating each king by the other: “In the twentieth year of Jeroboam king of Israel, Asa began to reign over Judah” (1 Kgs 15:9). This board lays them out the same way, with the prophets who spoke in their reigns and the records from outside the Bible that name them.
        </p>
        <div className="kings-dating">
          <div className="seg" role="radiogroup" aria-label="Chronology">
            {(['scholarly', 'traditional'] as const).map((d) => (
              <button key={d} role="radio" aria-checked={dating === d} className="seg-btn" onClick={() => setDating(d)}>
                {CHRONOLOGY_NAME[d]}
              </button>
            ))}
          </div>
          <span className="kings-dating-note">
            Reign dates follow {dating === 'scholarly' ? 'Gershon Galil, used here as the scholarly view' : 'Edwin Thiele, used here as the traditional view'}. Both read the same biblical numbers. They differ by a few years, mostly over how co-regencies are counted.
          </span>
        </div>
      </header>

      <div className={`kings-layout ${sel ? 'has-sel' : ''}`}>
        <div
          className="kings-board"
          role="group"
          aria-label="Reigns, earliest first"
          style={{ gridTemplateColumns: `var(--kb-year) repeat(${nI}, var(--kb-track)) minmax(0, 1fr) minmax(0, 1fr) repeat(${nJ}, var(--kb-track))`, gridTemplateRows: `auto ${rowsTpl}` } as React.CSSProperties}
        >
          <div className="kb-colhead" style={{ gridColumn: `2 / ${colIsrael + 1}`, gridRow: 1 }}>
            <span className="kb-swatch kb-israel" aria-hidden /> Israel <small>prophets · kings</small>
          </div>
          <div className="kb-colhead" style={{ gridColumn: `${colJudah} / -1`, gridRow: 1 }}>
            <span className="kb-swatch kb-judah" aria-hidden /> Judah <small>kings · prophets</small>
          </div>

          {board.rows.map((row, i) => {
            const gr = i + 2
            const showYear = i === 0 || board.rows[i - 1].year !== row.year
            return (
              <div key={`r${i}`} className="kb-row-wrap" style={{ display: 'contents' }}>
                <div className="kb-line" style={{ gridRow: gr }} aria-hidden />
                <div className="kb-year" style={{ gridRow: gr }}>
                  {showYear && <span>{fmtYear(row.year)}</span>}
                  {row.anchors.length > 0 && (
                    <button
                      className="kb-anchor"
                      onClick={() => scrollToAnchor(row.anchors[0].id)}
                      title={row.anchors.map((a) => a.title).join(' · ')}
                      aria-label={`Outside record${row.anchors.length > 1 ? 's' : ''} for ${fmtYear(row.year)}: ${row.anchors.map((a) => a.title).join('; ')}`}
                    >
                      <Landmark size={12} aria-hidden />
                    </button>
                  )}
                </div>
                {board.spans
                  .filter((s) => s.start === i)
                  .map((s) => {
                    const r = s.ruler
                    const col = r.kingdom === 'united' ? `${colIsrael} / ${colJudah + 1}` : r.kingdom === 'israel' ? `${colIsrael}` : `${colJudah}`
                    const rg = reign(r, dating)
                    return (
                      <button
                        key={r.id}
                        className={`kb-reign kb-${r.kingdom} ${sel === `k:${r.id}` ? 'is-sel' : ''} ${s.overlap ? 'has-overlap' : ''}`}
                        style={{ gridColumn: col, gridRow: `${s.start + 2} / ${s.end + 2}` }}
                        aria-pressed={sel === `k:${r.id}`}
                        aria-label={`${r.name}, ${KINGDOM[r.kingdom]}, ${fmtRange(rg)}`}
                        onClick={() => select(`k:${r.id}`)}
                      >
                        <span className="kb-name">{r.name}</span>
                        <span className="kb-dates">{fmtRange(rg).replace(' BC', '')}</span>
                      </button>
                    )
                  })}
                {(['israel', 'judah'] as const).flatMap((k) =>
                  board.prophets[k]
                    .filter((p) => p.start === i)
                    .map((p) => {
                      const col = k === 'israel' ? colIsrael - 1 - p.track : colJudah + 1 + p.track
                      return (
                        <button
                          key={p.prophet.id}
                          className={`kb-prophet kb-${k} ${sel === `p:${p.prophet.id}` ? 'is-sel' : ''}`}
                          style={{ gridColumn: col, gridRow: `${p.start + 2} / ${p.end + 2}` }}
                          aria-pressed={sel === `p:${p.prophet.id}`}
                          aria-label={`Prophet ${p.prophet.name}`}
                          title={p.prophet.name}
                          onClick={() => select(`p:${p.prophet.id}`)}
                        >
                          <span>{p.prophet.name}</span>
                        </button>
                      )
                    }),
                )}
                {row.end && (
                  <div className="kb-end" style={{ gridColumn: row.end.kingdom === 'israel' ? colIsrael : colJudah, gridRow: gr }}>
                    {row.end.text}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <aside className="kings-detail" aria-label="Details" aria-live="polite">
          {sel?.startsWith('k:') && rulerById[sel.slice(2)] ? (
            <RulerDetail r={rulerById[sel.slice(2)]} overlap={board.spans.find((s) => s.ruler.id === sel.slice(2))?.overlap ?? 0} onClose={() => select(null)} onPick={select} />
          ) : sel?.startsWith('p:') && prophets.some((p) => p.id === sel.slice(2)) ? (
            <ProphetDetail p={prophets.find((p) => p.id === sel.slice(2))!} onClose={() => select(null)} onPick={select} />
          ) : (
            <div className="kd-intro">
              <h2>How to read the board</h2>
              <p>Time runs downward. Each block is a reign: choose one for its dates under both chronologies, the chapters that tell it, and any record outside the Bible that names the king.</p>
              <p>The narrow bars are prophets, placed by the kings their books (or the stories in Kings) name. Reigns of a year or less get a readable minimum height, so the board is only roughly to scale.</p>
              <p>
                <Landmark size={13} aria-hidden /> marks a year fixed by an outside record. The list of them is below.
              </p>
              <Sources ids={KING_SOURCES} />
            </div>
          )}
        </aside>
      </div>

      <section className="lib-section kings-records" aria-labelledby="kings-rec-h">
        <h2 id="kings-rec-h">Outside the Bible: where the kings are named</h2>
        <div>
        <p className="kings-rec-lead">These synchronisms are why the dates can be fixed at all. Assyrian and Babylonian records are dated by their own year lists, so a king of Israel or Judah named in them can be pinned to a year.</p>
        <ul className="kings-rec-list">
          {[...anchors]
            .sort((a, b) => a.year - b.year)
            .map((a) => (
              <AnchorCard key={a.id} a={a} onPick={select} />
            ))}
        </ul>
        </div>
      </section>
    </div>
  )
}

function AnchorCard({ a, onPick }: { a: (typeof anchors)[number]; onPick: (id: string) => void }) {
  const goEra = useGoEra()
  const ev = a.evidence ? evidence.find((e) => e.id === a.evidence) : undefined
  return (
    <li id={`rec-${a.id}`} className="kings-rec">
      <div className="kings-rec-year">{fmtYear(a.year)}</div>
      <div>
        <h3>{a.title}</h3>
        <p>{a.text}</p>
        <div className="kings-rec-actions">
          {a.rulers.map((id) => (
            <button key={id} className="link" onClick={() => onPick(`k:${id}`)}>
              {rulerById[id].name}
            </button>
          ))}
          {ev && (
            <button className="link" onClick={() => goEra(ev.era, `evidence:${ev.id}`)}>
              <span className="era-dot" style={{ background: eraById[ev.era].color }} aria-hidden /> See the {ev.name}
            </button>
          )}
        </div>
        <Sources ids={a.sources} />
      </div>
    </li>
  )
}

function DetailHead({ eyebrow, title, onClose }: { eyebrow: string; title: string; onClose: () => void }) {
  return (
    <div className="kd-head">
      <div>
        <div className="kd-eyebrow">{eyebrow}</div>
        <h2>{title}</h2>
      </div>
      <button className="icon-btn" onClick={onClose} aria-label="Close details">
        <X size={17} />
      </button>
    </div>
  )
}

function RulerDetail({ r, overlap, onClose, onPick }: { r: Ruler; overlap: number; onClose: () => void; onPick: (id: string) => void }) {
  const dating = usePrefs((s) => s.dating)
  const other = dating === 'scholarly' ? 'traditional' : 'scholarly'
  const mine = reign(r, dating)
  const theirs = reign(r, other)
  const ps = prophets.filter((p) => p.under.includes(r.id))
  const recs = anchors.filter((a) => a.rulers.includes(r.id))
  return (
    <div className="kd">
      <DetailHead eyebrow={`${KINGDOM[r.kingdom]} · House of ${r.house}`} title={r.name + (r.alt ? ` (also ${r.alt})` : '')} onClose={onClose} />
      <dl className="kd-dates">
        <div className="is-current">
          <dt>{CHRONOLOGY_NAME[dating]}</dt>
          <dd>
            {fmtRange(mine)} · {years(mine)}
          </dd>
        </div>
        <div>
          <dt>{CHRONOLOGY_NAME[other]}</dt>
          <dd>
            {fmtRange(theirs)} · {years(theirs)}
          </dd>
        </div>
      </dl>
      {overlap > 0 && <p className="kd-note">This reckoning starts the reign {overlap} year{overlap === 1 ? '' : 's'} before the last one ended: a co-regency, with father and son ruling together.</p>}
      {r.note && <p className="kd-note">{r.note}</p>}
      <h3 className="kd-label">Read the account</h3>
      <div className="kd-chips">
        {r.refs.map((x) => (
          <RefChip key={x} r={x} />
        ))}
      </div>
      {ps.length > 0 && (
        <>
          <h3 className="kd-label">Prophets in this reign</h3>
          <div className="kd-chips">
            {ps.map((p) => (
              <button key={p.id} className="link" onClick={() => onPick(`p:${p.id}`)}>
                {p.name}
              </button>
            ))}
          </div>
        </>
      )}
      {recs.length > 0 && (
        <>
          <h3 className="kd-label">Named outside the Bible</h3>
          <ul className="kd-recs">
            {recs.map((a) => (
              <li key={a.id}>
                <strong>{a.title}</strong>, {fmtYear(a.year)}
              </li>
            ))}
          </ul>
        </>
      )}
      <Sources ids={KING_SOURCES} />
    </div>
  )
}

function ProphetDetail({ p, onClose, onPick }: { p: Prophet; onClose: () => void; onPick: (id: string) => void }) {
  const dating = usePrefs((s) => s.dating)
  return (
    <div className="kd">
      <DetailHead eyebrow={`Prophet · ${p.kingdom === 'israel' ? 'spoke in Israel' : 'spoke in Judah'}`} title={p.name} onClose={onClose} />
      <p className="kd-note">
        Active in the reigns of{' '}
        {p.under.map((id, i) => (
          <span key={id}>
            {i > 0 && (i === p.under.length - 1 ? ' and ' : ', ')}
            <button className="link" onClick={() => onPick(`k:${id}`)}>
              {rulerById[id].name}
            </button>
          </span>
        ))}
        , roughly {fmtRange(prophetSpan(p, dating))} ({CHRONOLOGY_NAME[dating]}). That is the span of those reigns, not a measured career.
      </p>
      <h3 className="kd-label">Where the kings are named</h3>
      <div className="kd-chips">
        <RefChip r={p.ref} />
        {p.book && <RefChip r={`${p.book} 1`} label={`Read ${p.name} from the start`} />}
      </div>
      <Sources ids={KING_SOURCES} />
    </div>
  )
}
