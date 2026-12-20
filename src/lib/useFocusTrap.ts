import { useEffect, type RefObject } from 'react'

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])'

/**
 * Modal focus handling (WAI-ARIA dialog pattern):
 * keeps Tab / Shift+Tab inside the dialog and, when it closes, returns focus to whatever opened it.
 */
export function useFocusTrap(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null
    const root0 = ref.current
    const onKey = (e: KeyboardEvent) => {
      const root = ref.current
      if (e.key !== 'Tab' || !root) return
      const items = [...root.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement)
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const active = document.activeElement as HTMLElement
      if (!root.contains(active)) {
        e.preventDefault()
        first.focus()
      } else if (e.shiftKey && (active === first || active === root)) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && active === last) {
        e.preventDefault()
        first.focus()
      }
    }
    document.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('keydown', onKey, true)
      // Restore focus to the opener, but only if nothing else has claimed it meanwhile
      // (exit animations finish late; another dialog may already be open and focused).
      const now = document.activeElement
      const unclaimed = !now || now === document.body || (root0?.contains(now) ?? false)
      if (unclaimed && opener && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true })
    }
  }, [ref])
}
