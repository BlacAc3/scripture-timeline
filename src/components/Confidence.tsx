import type { Confidence } from '../data/types'

export const CONFIDENCE: Record<Confidence, { label: string; help: string }> = {
  attested: { label: 'Attested', help: 'Confirmed by a dated artifact or a record written at the time.' },
  consensus: { label: 'Consensus', help: 'Broad agreement among historians and biblical scholars.' },
  debated: { label: 'Debated', help: 'Serious scholars disagree. The range shown covers the main views.' },
  traditional: { label: 'Tradition', help: 'Comes from church or synagogue tradition and cannot be independently confirmed.' },
}

/** `dot` shows only the coloured dot; the label stays for screen readers and in the tooltip. */
export function ConfBadge({ c, dot = false }: { c: Confidence; dot?: boolean }) {
  return (
    <span className={`conf conf-${c} ${dot ? 'conf-only-dot' : ''}`} title={`${CONFIDENCE[c].label}: ${CONFIDENCE[c].help}`}>
      <span className="conf-dot" aria-hidden />
      {dot ? <span className="sr-only">{CONFIDENCE[c].label}</span> : CONFIDENCE[c].label}
    </span>
  )
}
