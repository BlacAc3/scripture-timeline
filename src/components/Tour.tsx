import { useEffect, useLayoutEffect, useState } from 'react'
import { motion } from 'motion/react'
import { useUI, usePrefs, type Layout } from '../store'

type Step = { target: string; title: string; text: string | Record<Layout, string> }

const STEPS: Step[] = [
  { target: 'timeline', title: 'Move through time', text: 'Drag along this timeline, click an era, or press ← / → to travel from Abraham to the King James Bible. Gold ticks are Old Testament books, red ticks New Testament books.' },
  {
    target: 'era',
    title: 'What was happening',
    text: {
      scroll: 'Each era reads as one page: a plain summary, a map, then the events in order. Every claim has a “sources” button, and the timeline follows as you scroll.',
      columns: 'Each era opens with a plain summary. On the left, events are listed with their evidence, and every claim has a “sources” button.',
    },
  },
  {
    target: 'content',
    title: 'Books, writings & evidence',
    text: {
      scroll: 'Beside each event, the margin lists the Bible books written about then, early-church writings like the Didache, and museum artifacts. Open one for its origin story.',
      columns: 'See which Bible books were written in this era, which early-church letters (like the Didache) belong here, and which museum artifacts back it up. Open a card for its origin story.',
    },
  },
  { target: 'search', title: 'All of Scripture, one click away', text: 'Click any reference to read it in WEB, KJV or NIV, or search all 31,000 verses. The “Scholarly / Traditional” toggle shows both ways of dating every book.' },
]

export function Tour() {
  const step = useUI((s) => s.tourStep)
  const setStep = useUI((s) => s.setTourStep)
  const setDone = usePrefs((s) => s.setTourDone)
  const layout = usePrefs((s) => s.layout)
  const [rect, setRect] = useState<DOMRect | null>(null)

  useLayoutEffect(() => {
    if (step === null) return
    const measure = () => {
      const el = document.querySelector(`[data-tour="${STEPS[step].target}"]`)
      // in the scroll layout a target can be further down the page: bring it into view first
      const r = el?.getBoundingClientRect()
      if (el && r && (r.top < 0 || r.bottom > window.innerHeight) && r.height < window.innerHeight * 0.6) el.scrollIntoView({ block: 'center' })
      setRect(el ? el.getBoundingClientRect() : null)
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [step])

  const finish = () => {
    setStep(null)
    setDone(true)
  }
  useEffect(() => {
    if (step === null) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && finish()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  if (step === null) return null
  const s = STEPS[step]
  const pad = 6
  const vw = window.innerWidth
  const vh = window.innerHeight
  const cardW = Math.min(360, vw - 24)
  let left = 12
  let top = vh / 2 - 90
  if (rect) {
    left = Math.min(vw - cardW - 12, Math.max(12, rect.left + rect.width / 2 - cardW / 2))
    top = rect.bottom + 14 + 190 < vh ? rect.bottom + 14 : Math.max(12, rect.top - 14 - 200)
    if (rect.height > vh * 0.6) {
      top = Math.min(vh - 220, rect.top + 40)
      left = rect.right + cardW + 24 < vw ? rect.right + 12 : rect.left - cardW - 12 > 0 ? rect.left - cardW - 12 : left
    }
  }
  return (
    <div className="tour" role="dialog" aria-modal="true" aria-labelledby="tour-title">
      {rect && <motion.div className="tour-spot" initial={false} animate={{ left: rect.left - pad, top: rect.top - pad, width: rect.width + pad * 2, height: rect.height + pad * 2 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} />}
      <motion.div className="tour-card" key={step} style={{ width: cardW }} initial={{ opacity: 0, left, top: top + 8 }} animate={{ opacity: 1, left, top }} transition={{ duration: 0.25 }}>
        <div className="tour-step">
          Step {step + 1} of {STEPS.length}
        </div>
        <h2 id="tour-title">{s.title}</h2>
        <p>{typeof s.text === 'string' ? s.text : s.text[layout]}</p>
        <div className="tour-actions">
          <button className="btn btn-ghost" onClick={finish}>
            Skip
          </button>
          <div className="tour-dots" aria-hidden>
            {STEPS.map((_, i) => <span key={i} className={i === step ? 'on' : ''} />)}
          </div>
          {step > 0 && (
            <button className="btn" onClick={() => setStep(step - 1)}>
              Back
            </button>
          )}
          <button className="btn btn-primary" autoFocus onClick={() => (step < STEPS.length - 1 ? setStep(step + 1) : finish())}>
            {step < STEPS.length - 1 ? 'Next' : 'Start exploring'}
          </button>
        </div>
      </motion.div>
    </div>
  )
}
