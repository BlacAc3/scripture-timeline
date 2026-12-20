import { lazy } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronLeft, ChevronRight, Crown } from 'lucide-react'
import { Link } from 'react-router'
import type { Era } from '../data/types'
import { eras, eraIndex } from '../lib/data'
import { fmtRange } from '../lib/years'
import { useGoEra } from '../lib/nav'
import { reducedMotion } from '../store'

/** The map / river / artifact stage, loaded on demand. Shared by both era layouts. */
export const Stage = lazy(() => import('./Stage'))

const KINGS_ERAS = new Set(['united', 'divided', 'judah'])

/** The era's title block. `steps` adds previous/next buttons (the columns layout has no other). */
export function EraHeader({ era, steps = true }: { era: Era; steps?: boolean }) {
  const i = eraIndex(era.id)
  const goEra = useGoEra()
  const prev = eras[i - 1]
  const next = eras[i + 1]
  return (
    <header className="era-header" data-tour="era">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={era.id}
          initial={reducedMotion() ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.5, ease: [0.33, 0, 0.15, 1] }}
        >
          <div className="era-eyebrow">
            <span className="era-dot" style={{ background: era.color }} aria-hidden />
            Era {i + 1} of {eras.length} · {fmtRange(era.range, i < 6)}
          </div>
          <h1 className="era-title">{era.name}</h1>
          <p className="era-tagline">{era.tagline}</p>
          <p className="era-summary">{era.summary}</p>
          {KINGS_ERAS.has(era.id) && (
            <Link className="link era-kings-link" to="/kings">
              <Crown size={14} aria-hidden /> Kings of Israel and Judah, side by side
            </Link>
          )}
        </motion.div>
      </AnimatePresence>
      {steps && (
        <nav className="era-steps" aria-label="Previous and next era">
          <button className="btn btn-ghost" disabled={!prev} onClick={() => prev && goEra(prev.id)}>
            <ChevronLeft size={16} aria-hidden /> {prev ? prev.name : 'Start'}
          </button>
          <button className="btn btn-ghost" disabled={!next} onClick={() => next && goEra(next.id)}>
            {next ? next.name : 'End'} <ChevronRight size={16} aria-hidden />
          </button>
        </nav>
      )}
    </header>
  )
}
