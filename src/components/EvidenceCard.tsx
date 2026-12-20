import { Box } from 'lucide-react'
import type { Evidence } from '../data/types'
import { places } from '../data/places'
import { fmtRange } from '../lib/years'
import { usePrefs, useUI, HAS_WEBGL } from '../store'
import { ConfBadge } from './Confidence'
import { RefList } from './RefChip'
import { Sources } from './Sources'
import { Collapsible } from './Collapsible'
import { NoteHead } from './BookCard'

const MODEL_LABEL: Record<Evidence['model'], string> = {
  stele: 'Stone stele', cylinder: 'Clay cylinder', prism: 'Clay prism', scroll: 'Scroll', codex: 'Codex (book)',
  papyrus: 'Papyrus fragment', tablet: 'Tablet / ostracon', inscription: 'Inscription', amulet: 'Silver amulet',
}

export function EvidenceCard({ x, open, onToggle, scrollOnOpen, note }: { x: Evidence; open: boolean; onToggle: () => void; scrollOnOpen?: boolean; note?: boolean }) {
  const use3D = usePrefs((s) => s.use3D)
  const setStage = useUI((s) => s.setStage)
  return (
    <Collapsible
      id={`evidence-${x.id}`}
      open={open}
      onToggle={onToggle}
      scrollOnOpen={scrollOnOpen}
      accent="var(--c-attested)"
      className={note ? 'card-note' : ''}
      head={
        note ? (
          <NoteHead name={x.name} date={fmtRange(x.date, true)} c={x.confidence} />
        ) : (
        <>
          <div className="card-eyebrow">{MODEL_LABEL[x.model]}{x.place && places[x.place] ? ` · ${places[x.place].name}` : ''}</div>
          <h3 className="card-title">{x.name}</h3>
          <div className="card-meta">
            <span>{fmtRange(x.date, true)}</span>
            <ConfBadge c={x.confidence} />
          </div>
        </>
        )
      }
    >
      {note && (
        <p className="note-eyebrow">
          {MODEL_LABEL[x.model]}
          {x.place && places[x.place] ? ` · ${places[x.place].name}` : ''} <ConfBadge c={x.confidence} />
        </p>
      )}
      <p className="origin">{x.significance}</p>
      <dl className="facts">
        <div>
          <dt>Where it is now</dt>
          <dd>{x.housedAt}</dd>
        </div>
      </dl>
      <RefList refs={x.refs} label="Connects to" />
      <div className="card-actions">
        {use3D && HAS_WEBGL && (
          <button className="btn" onClick={() => setStage('artifact', x.id)}>
            <Box size={15} aria-hidden /> View model
          </button>
        )}
        <Sources ids={x.sources} />
      </div>
      {use3D && HAS_WEBGL && <p className="fine">The 3D model is a simplified illustration of the object’s form, not a scan.</p>}
    </Collapsible>
  )
}
