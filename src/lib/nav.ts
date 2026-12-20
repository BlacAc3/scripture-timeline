import { useCallback } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'

/** Scripture reader state lives in the URL (?read=John 3:16) so any passage is linkable. */
export function useReader() {
  const [params, setParams] = useSearchParams()
  const read = params.get('read')
  const open = useCallback(
    (ref: string, replace = false) =>
      setParams(
        (p) => {
          p.set('read', ref)
          return p
        },
        { replace },
      ),
    [setParams],
  )
  const close = useCallback(
    () =>
      setParams((p) => {
        p.delete('read')
        return p
      }),
    [setParams],
  )
  return { read, open, close }
}

/** Navigate to an era (optionally focusing an item) while keeping the reader open if it is. */
export function useGoEra() {
  const navigate = useNavigate()
  const loc = useLocation()
  return useCallback(
    (eraId: string, focus?: string, opts?: { keepReader?: boolean; replace?: boolean }) => {
      const p = new URLSearchParams(loc.search)
      if (focus) p.set('focus', focus)
      else p.delete('focus')
      if (!opts?.keepReader) p.delete('read')
      const qs = p.toString()
      navigate(`/era/${eraId}${qs ? '?' + qs : ''}`, { replace: opts?.replace })
    },
    [navigate, loc.search],
  )
}
