import { Component, lazy, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { Map as MapIcon, Waves, Box, X } from 'lucide-react'
import type { Era } from '../data/types'
import { evidenceIn } from '../lib/data'
import { usePrefs, useUI, HAS_WEBGL, type StageMode } from '../store'
import { eraPins, eraRoutes, eraBounds, PIN_COLOR, PIN_LABEL, type Pin, type PinKind } from '../map/eraPins'
import { MapSvg } from '../map/MapSvg'
import { RefChip } from './RefChip'
import { useGoEra } from '../lib/nav'

const Scene3D = lazy(() => import('../three/Scene3D'))

/** If WebGL or a 3D scene fails at runtime, show the 2D map instead of a blank stage. */
class Fallback3D extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err: unknown) {
    console.warn('3D stage failed; using the 2D map.', err)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export default function Stage({ era }: { era: Era }) {
  const dating = usePrefs((s) => s.dating)
  const use3D = usePrefs((s) => s.use3D) && HAS_WEBGL
  const { stage, artifactId, setStage } = useUI()
  const goEra = useGoEra()
  const [, setParams] = useSearchParams()
  const pins = useMemo(() => eraPins(era.id, dating), [era.id, dating])
  const routes = useMemo(() => eraRoutes(era.id), [era.id])
  const bounds = useMemo(() => eraBounds(pins, routes), [pins, routes])
  const evidence = evidenceIn(era.id)
  const [sel, setSel] = useState<Pin | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const [aspect, setAspect] = useState(1.6)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(([e]) => setAspect(Math.max(0.6, e.contentRect.width / Math.max(1, e.contentRect.height))))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // leave artifact mode when its object is not in this era; close pin popover on era change
  useEffect(() => {
    setSel(null)
    if (stage === 'artifact' && !evidence.some((x) => x.id === artifactId)) setStage('map')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [era.id])

  // a place name was clicked: switch to the map and select its pin
  const mapPlace = useUI((s) => s.mapPlace)
  const setMapPlace = useUI((s) => s.setMapPlace)
  useEffect(() => {
    if (!mapPlace) return
    const pin = pins.find((p) => p.place === mapPlace)
    if (pin) {
      if (stage !== 'map') setStage('map')
      setSel(pin)
    }
    setMapPlace(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapPlace])

  const mode: StageMode = use3D ? stage : 'map'
  const artifact = evidence.find((x) => x.id === artifactId) ?? null
  const modes: { id: StageMode; label: string; icon: typeof MapIcon; show: boolean }[] = [
    { id: 'map', label: 'Map', icon: MapIcon, show: true },
    { id: 'river', label: 'River of time', icon: Waves, show: use3D },
    { id: 'artifact', label: 'Artifacts', icon: Box, show: use3D && evidence.length > 0 },
  ]

  const svg = <MapSvg pins={pins} routes={routes} bounds={bounds} aspect={aspect} onPin={setSel} selected={sel?.place ?? null} />
  const kinds = [...new Set(pins.map((p) => p.kind))] as PinKind[]

  return (
    <div className="stage" ref={box} data-tour="stage">
      <div className="stage-canvas">
        {use3D ? (
          <Fallback3D fallback={svg}>
          <Suspense fallback={svg}>
            <Scene3D mode={mode} era={era} pins={pins} routes={routes} bounds={bounds} onPin={setSel} selected={sel?.place ?? null} artifact={artifact} onEra={(id) => goEra(id)} />
          </Suspense>
          </Fallback3D>
        ) : (
          svg
        )}
      </div>

      {modes.filter((m) => m.show).length > 1 && (
        <div className="stage-modes" role="tablist" aria-label="Visual">
          {modes
            .filter((m) => m.show)
            .map((m) => (
              <button
                key={m.id}
                role="tab"
                aria-selected={mode === m.id}
                className="stage-mode"
                onClick={() => setStage(m.id, m.id === 'artifact' ? (artifact?.id ?? evidence[0]?.id) : null)}
              >
                <m.icon size={14} aria-hidden /> {m.label}
              </button>
            ))}
        </div>
      )}

      {mode === 'map' && (
        <div className="stage-legend">
          {kinds.map((k) => (
            <span key={k} className="legend-item">
              <span className="legend-dot" style={{ background: PIN_COLOR[k] }} />
              {PIN_LABEL[k]}
            </span>
          ))}
          {routes.length > 0 && (
            <details className="legend-routes">
              <summary>
                {routes.length} route{routes.length > 1 ? 's' : ''}
              </summary>
              <ul>
                {routes.map((r) => (
                  <li key={r.id}>
                    <span className={`route-swatch route-${r.kind}`} />
                    {r.label}
                    {r.ref && <RefChip r={r.ref} />}
                  </li>
                ))}
              </ul>
            </details>
          )}
          {!pins.length && <span className="legend-item">No mapped places for this era</span>}
        </div>
      )}

      {mode === 'artifact' && (
        <div className="stage-artifacts">
          {evidence.map((x) => (
            <button key={x.id} className={`chip ${x.id === artifactId ? 'is-on' : ''}`} onClick={() => setStage('artifact', x.id)}>
              {x.name}
            </button>
          ))}
          {artifact && (
            <button className="link" onClick={() => setParams((p) => (p.set('focus', `evidence:${artifact.id}`), p))}>
              About this object →
            </button>
          )}
        </div>
      )}

      {mode === 'river' && <div className="stage-hint">Each band is one era (width compressed). Click a band to jump there.</div>}

      {sel && mode === 'map' && (
        <div className="pin-pop" role="dialog" aria-label={sel.name}>
          <div className="pin-pop-head">
            <strong>{sel.name}</strong>
            <button className="icon-btn" onClick={() => setSel(null)} aria-label="Close">
              <X size={15} />
            </button>
          </div>
          <ul>
            {sel.items.map((it) => (
              <li key={it.focus}>
                <button className="pin-item" onClick={() => goEra(era.id, it.focus, { keepReader: true, replace: true })}>
                  <span className="legend-dot" style={{ background: PIN_COLOR[it.kind] }} />
                  {it.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
