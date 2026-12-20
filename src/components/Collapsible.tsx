import { useEffect, useId, useRef, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'

interface Props {
  open: boolean
  onToggle: () => void
  head: ReactNode
  children: ReactNode
  className?: string
  accent?: string
  scrollOnOpen?: boolean
  id?: string
}

/** Card with a header button that expands its body. Used for books, writings and evidence. */
export function Collapsible({ open, onToggle, head, children, className = '', accent, scrollOnOpen, id }: Props) {
  const bodyId = useId()
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    if (open && scrollOnOpen) ref.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [open, scrollOnOpen])
  return (
    <article ref={ref} id={id} className={`card ${open ? 'is-open' : ''} ${className}`} style={accent ? ({ '--card-accent': accent } as React.CSSProperties) : undefined}>
      <button className="card-head" aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
        <div className="card-head-main">{head}</div>
        <ChevronDown className="card-chevron" size={18} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={bodyId}
            className="card-body-wrap"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="card-body">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  )
}
