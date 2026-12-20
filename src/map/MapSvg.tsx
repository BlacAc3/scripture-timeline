import { useEffect, useMemo, useRef, useState } from 'react'
import { animate } from 'motion'
import land from './land.json'
import { project, placeXY } from './project'
import type { Pin } from './eraPins'
import { PIN_COLOR } from './eraPins'
import type { Route } from './routes'
import { reducedMotion, useUI } from '../store'

const LAND_PATH = (land.rings as number[][][])
  .map((ring) => 'M' + ring.map(([lng, lat]) => project(lng, lat).map((n) => n.toFixed(2)).join(' ')).join('L') + 'Z')
  .join('')

interface Props {
  pins: Pin[]
  routes: Route[]
  bounds: { cx: number; cy: number; w: number; h: number }
  aspect: number
  onPin: (p: Pin) => void
  selected: string | null
}

/** 2D map: the fallback when 3D is off/unavailable, and the placeholder while 3D loads. */
export function MapSvg({ pins, routes, bounds, aspect, onPin, selected }: Props) {
  const hover = useUI((s) => s.hoverPlace)
  // fit bounds into the container aspect
  const target = useMemo(() => {
    let { w, h } = bounds
    if (w / h < aspect) w = h * aspect
    else h = w / aspect
    return [bounds.cx - w / 2, bounds.cy - h / 2, w, h]
  }, [bounds, aspect])
  const [vb, setVb] = useState(target)
  const cur = useRef(target)
  useEffect(() => {
    if (reducedMotion()) {
      cur.current = target
      setVb(target)
      return
    }
    const from = cur.current
    const ctl = animate(0, 1, {
      duration: 0.9,
      ease: [0.65, 0, 0.35, 1],
      onUpdate: (t) => {
        const v = from.map((f, i) => f + (target[i] - f) * t)
        cur.current = v
        setVb(v)
      },
    })
    return () => ctl.stop()
  }, [target])

  const k = vb[2] / 40 // scale for strokes/labels relative to view width
  return (
    <svg className="map-svg" viewBox={vb.join(' ')} preserveAspectRatio="xMidYMid slice" role="group" aria-label="Map of places in this era">
      <defs>
        <pattern id="grid" width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M5 0H0V5" fill="none" stroke="rgba(226,196,124,0.07)" strokeWidth="0.05" />
        </pattern>
      </defs>
      <rect x="-60" y="-40" width="120" height="80" fill="#13203a" />
      <rect x="-60" y="-40" width="120" height="80" fill="url(#grid)" />
      <path d={LAND_PATH} fill="#d9c9a3" stroke="#a8946c" strokeWidth={0.06 * k} />
      {routes.map((r) => {
        const pts = r.stops.map(placeXY).filter(Boolean) as [number, number][]
        const d = pts.map((p, i) => {
          if (i === 0) return `M${p[0]} ${p[1]}`
          const [a, b] = [pts[i - 1], p]
          const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2
          const dx = b[0] - a[0], dy = b[1] - a[1]
          const bend = 0.18
          return `Q${mx - dy * bend} ${my + dx * bend} ${b[0]} ${b[1]}`
        }).join('')
        return (
          <path key={r.id} d={d} fill="none" className={`route route-${r.kind}`} strokeWidth={0.12 * k} strokeDasharray={r.kind === 'letter' ? `${0.3 * k} ${0.3 * k}` : undefined} />
        )
      })}
      {pins.map((p) => {
        const on = hover === p.place || selected === p.place
        return (
          <g key={p.place} transform={`translate(${p.x} ${p.y})`} className={`pin ${on ? 'is-on' : ''}`} onClick={() => onPin(p)} role="button" tabIndex={0} aria-label={`${p.name}: ${p.items.map((i) => i.label).join(', ')}`} onKeyDown={(e) => e.key === 'Enter' && onPin(p)}>
            <circle r={(on ? 0.55 : 0.38) * k} fill={PIN_COLOR[p.kind]} stroke="#fdfaf3" strokeWidth={0.1 * k} />
            {p.items.length > 1 && (
              <text y={0.15 * k} textAnchor="middle" fontSize={0.42 * k} fill="#fff" fontWeight={700}>
                {p.items.length}
              </text>
            )}
            {(!p.minor || on) && (
              <text className="pin-label" x={0.7 * k} y={0.25 * k} fontSize={0.7 * k}>
                {p.name}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}
