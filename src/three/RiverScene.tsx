import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { CameraControls } from '@react-three/drei'
import { useLabels, type Label3D } from './labels'
import { eras } from '../data/eras'
import { books } from '../data/books'
import { writings } from '../data/writings'
import type { Era } from '../data/types'
import { eraSpan, yearToX, mid } from '../lib/years'
import { bookDate } from '../lib/data'
import { reducedMotion, usePrefs } from '../store'

/** The whole story as a winding river: one band per era, scrolls and tablets floating where books were written. */
const LEN = 120
const curve = new THREE.CatmullRomCurve3(
  Array.from({ length: 9 }, (_, i) => new THREE.Vector3(-LEN / 2 + (i * LEN) / 8, 0, Math.sin(i * 1.1) * 6)),
)
curve.arcLengthDivisions = 400

function band(x0: number, x1: number) {
  const n = Math.max(4, Math.round((x1 - x0) * 160))
  const pts = Array.from({ length: n + 1 }, (_, i) => curve.getPointAt(x0 + ((x1 - x0) * i) / n))
  const sub = new THREE.CatmullRomCurve3(pts)
  // a flattened tube reads as a ribbon of water
  const g = new THREE.TubeGeometry(sub, n * 2, 1, 10, false)
  g.scale(1, 0.18, 1)
  return g
}

export function RiverScene({ era, onEra }: { era: Era; onEra: (id: string) => void }) {
  const dating = usePrefs((s) => s.dating)
  const bands = useMemo(() => eraSpan.map((s) => ({ ...s, geo: band(s.x0, s.x1 - 0.002) })), [])
  const controls = useRef<CameraControls>(null)

  const markers = useMemo(() => {
    const items = [
      ...books.map((b) => ({ id: b.id, label: b.name, year: mid(bookDate(b, dating)), kind: b.testament })),
      ...writings.map((w) => ({ id: w.id, label: w.title, year: mid(w.date), kind: 'W' as const })),
    ].sort((a, b) => a.year - b.year)
    const stackAt = new Map<number, number>()
    return items.map((it) => {
      const u = Math.min(0.999, Math.max(0, yearToX(it.year)))
      const key = Math.round(u * 90)
      const k = stackAt.get(key) ?? 0
      stackAt.set(key, k + 1)
      const p = curve.getPointAt(u)
      // stack up to 5 high, then start a new column behind
      const col = Math.floor(k / 5)
      return { ...it, pos: new THREE.Vector3(p.x + (col % 2 ? 0.45 : -0.45) * Math.ceil(col / 2), 1.1 + (k % 5) * 0.55, p.z - col * 0.5) }
    })
  }, [dating])

  const idx = eraSpan.findIndex((s) => s.era.id === era.id)
  const labels = useMemo<Label3D[]>(
    () =>
      eraSpan
        .map((s, i) => ({ s, i }))
        .filter(({ i }) => Math.abs(i - idx) <= 1)
        .map(({ s, i }) => {
          const p = curve.getPointAt((s.x0 + s.x1) / 2)
          return { id: s.era.id, pos: [p.x, -0.2, p.z + 1.6] as [number, number, number], text: s.era.name, className: `river-label ${i === idx ? 'is-on' : ''}`, onClick: () => onEra(s.era.id) }
        }),
    [idx, onEra],
  )
  useLabels(labels)

  useEffect(() => {
    const s = eraSpan.find((s) => s.era.id === era.id)!
    const p = curve.getPointAt((s.x0 + s.x1) / 2)
    controls.current?.setLookAt(p.x - 2, 9, p.z + 17, p.x, 0.5, p.z, !reducedMotion())
  }, [era.id])

  return (
    <>
      <hemisphereLight args={['#fff6e0', '#0f1626', 1]} />
      <directionalLight position={[10, 20, 10]} intensity={1.2} />
      {bands.map((b) => (
        <EraBand key={b.era.id} era={b.era} geo={b.geo} active={b.era.id === era.id} onClick={() => onEra(b.era.id)} />
      ))}
      {markers.map((m) => (
        <mesh key={m.id} position={m.pos} rotation={[0, 0, 0]}>
          {m.kind === 'W' ? <octahedronGeometry args={[0.22]} /> : <boxGeometry args={[0.32, 0.42, 0.06]} />}
          <meshStandardMaterial color={m.kind === 'OT' ? '#d4a23c' : m.kind === 'NT' ? '#c0392b' : '#a9b4f0'} emissive={m.kind === 'OT' ? '#5a3f08' : m.kind === 'NT' ? '#4a0f0a' : '#20284d'} />
        </mesh>
      ))}
      <CameraControls ref={controls} minDistance={6} maxDistance={70} maxPolarAngle={1.35} smoothTime={0.7} />
    </>
  )
}

function EraBand({ era, geo, active, onClick }: { era: Era; geo: THREE.BufferGeometry; active: boolean; onClick: () => void }) {
  const [hov, setHov] = useState(false)
  const m = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    if (!m.current) return
    const y = active ? 0.25 : 0
    m.current.position.y = THREE.MathUtils.damp(m.current.position.y, y, 6, dt)
  })
  return (
    <group>
      <mesh
        ref={m}
        geometry={geo}
        onClick={(e) => (e.stopPropagation(), onClick())}
        onPointerOver={(e) => (e.stopPropagation(), setHov(true), (document.body.style.cursor = 'pointer'))}
        onPointerOut={() => (setHov(false), (document.body.style.cursor = ''))}
      >
        <meshStandardMaterial color={era.color} emissive={era.color} emissiveIntensity={active ? 0.55 : hov ? 0.35 : 0.08} roughness={0.35} metalness={0.15} transparent opacity={active || hov ? 1 : 0.72} />
      </mesh>
    </group>
  )
}

export const ERA_COUNT = eras.length
