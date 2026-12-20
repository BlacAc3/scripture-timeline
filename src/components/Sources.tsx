import { useId, useState } from 'react'
import { Link } from 'react-router'
import { ExternalLink, Library } from 'lucide-react'
import { sources } from '../data/sources'
import type { SourceKind } from '../data/types'

export const KIND_LABEL: Record<SourceKind, string> = {
  primary: 'Ancient text',
  museum: 'Museum / artifact',
  reference: 'Reference work',
  scholarship: 'Scholarship',
}

/** Inline, expandable citation list attached to every claim. */
export function Sources({ ids }: { ids: string[] }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="sources">
      <button className="sources-toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
        <Library size={13} aria-hidden />
        {ids.length} source{ids.length === 1 ? '' : 's'}
      </button>
      {open && (
        <ul id={id} className="sources-list">
          {ids.map((sid) => (
            <SourceLine key={sid} id={sid} />
          ))}
        </ul>
      )}
    </div>
  )
}

export function SourceLine({ id }: { id: string }) {
  const s = sources[id]
  if (!s) return null
  return (
    <li className="source-line">
      <span className={`kind kind-${s.kind}`}>{KIND_LABEL[s.kind]}</span>
      <span>
        {s.url ? (
          <a href={s.url} target="_blank" rel="noreferrer noopener">
            {s.title}
            <ExternalLink size={11} aria-label="(opens in new tab)" />
          </a>
        ) : (
          <Link to={`/sources#src-${s.id}`}>{s.title}</Link>
        )}
        {(s.author || s.publisher) && <span className="source-meta"> · {[s.author, s.publisher].filter(Boolean).join(', ')}</span>}
      </span>
    </li>
  )
}
