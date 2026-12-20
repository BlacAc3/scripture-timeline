import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { CameraControls, QuadraticBezierLine } from '@react-three/drei'
import { useLabels, type Label3D } from './labels'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import land from '../map/land.json'
import { project, placeXY } from '../map/project'
import { PIN_COLOR, type Pin } from '../map/eraPins'
import type { Route } from '../map/routes'
import type { Era } from '../data/types'
import { reducedMotion, useUI } from '../store'

let landGeo: THREE.BufferGeometry | null = null
function getLand() {
  if (landGeo) return landGeo
  const geos: THREE.BufferGeometry[] = []
  for (const ring of land.rings as number[][][]) {
    if (ring.length < 4) continue
    const shape = new THREE.Shape(ring.map(([lng, lat]) => {
      const [x, y] = project(lng, lat)
      return new THREE.Vector2(x, -y)
    }))
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false, curveSegments: 1 })
    g.deleteAttribute('uv')
    geos.push(g)
  }
  landGeo = mergeGeometries(geos, false)
  landGeo.rotateX(-Math.PI / 2)
  landGeo.computeVertexNormals()
  return landGeo
}

const ROUTE_COLOR = { journey: '#e2c47c', letter: '#a9b4f0', conquest: '#e0604f' } as const

export function MapScene({ era, pins, routes, bounds, onPin, selected }: { era: Era; pins: Pin[]; routes: Route[]; bounds: { cx: number; cy: number; w: number; h: number }; onPin: (p: Pin) => void; selected: string | null }) {
  const geo = useMemo(getLand, [])
  const controls = useRef<CameraControls>(null)
  const { size } = useThree()
  const hover = useUI((s) => s.hoverPlace)
  const [hov, setHov] = useState<string | null>(null)
  const labels = useMemo<Label3D[]>(
    () =>
      pins
        .filter((p) => !p.minor || p.place === hov || p.place === hover || p.place === selected)
        .map((p) => ({
          id: p.place,
          pos: [p.x, 1.6, p.y],
          className: `pin3d-label ${p.place === hover || p.place === selected ? 'is-on' : ''}`,
          title: p.items.map((i) => i.label).join(' · '),
          onClick: () => onPin(p),
          text: (
            <>
              {p.name}
              {p.items.length > 1 && <span className="pin3d-n">{p.items.length}</span>}
            </>
          ),
        })),
    [pins, hov, hover, selected, onPin],
  )
  useLabels(labels)

  // fly to the era
  useEffect(() => {
    const c = controls.current
    if (!c) return
    const aspect = size.width / Math.max(1, size.height)
    const span = Math.max(bounds.w / aspect, bounds.h) // vertical extent needed
    const d = Math.min(70, Math.max(9, span * 1.55))
    c.setLookAt(bounds.cx, d * 0.82, bounds.cy + d * 0.55, bounds.cx, 0, bounds.cy, !reducedMotion())
  }, [bounds, size.width, size.height])

  return (
    <>
      <hemisphereLight args={['#fff6e0', '#1b2440', 0.9]} />
      <directionalLight position={[-20, 30, -10]} intensity={1.4} color="#ffe9c0" />
      <mesh geometry={geo}>
        <meshStandardMaterial color="#d9c9a3" roughness={0.92} metalness={0} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.01, 0]}>
        <planeGeometry args={[220, 160]} />
        <meshStandardMaterial color="#16264a" roughness={0.6} metalness={0.1} />
      </mesh>
      {routes.map((r) => (
        <RouteLine key={r.id} route={r} />
      ))}
      {pins.map((p) => (
        <Pin3D key={p.place} pin={p} on={hover === p.place || selected === p.place} onPin={onPin} onHover={(h) => setHov(h ? p.place : null)} color={p.kind === 'event' ? era.color : PIN_COLOR[p.kind]} />
      ))}
      <CameraControls ref={controls} minDistance={5} maxDistance={80} maxPolarAngle={1.25} smoothTime={0.6} />
    </>
  )
}

function Pin3D({ pin, on, onPin, onHover, color }: { pin: Pin; on: boolean; onPin: (p: Pin) => void; onHover: (h: boolean) => void; color: string }) {
  const [hov, setHovState] = useState(false)
  const setHov = (h: boolean) => (setHovState(h), onHover(h))
  const g = useRef<THREE.Group>(null)
  useFrame((_, dt) => {
    if (!g.current) return
    const target = on || hov ? 1.5 : 1
    g.current.scale.setScalar(THREE.MathUtils.damp(g.current.scale.x, target, 10, dt))
  })
  return (
    <group position={[pin.x, 0.22, pin.y]}>
      <group ref={g}>
        <mesh position={[0, 0.45, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.9, 6]} />
          <meshStandardMaterial color="#fdfaf3" />
        </mesh>
        <mesh
          position={[0, 0.95, 0]}
          onClick={(e) => (e.stopPropagation(), onPin(pin))}
          onPointerOver={(e) => (e.stopPropagation(), setHov(true), (document.body.style.cursor = 'pointer'))}
          onPointerOut={() => (setHov(false), (document.body.style.cursor = ''))}
        >
          <sphereGeometry args={[0.24, 20, 16]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={on || hov ? 0.6 : 0.25} />
        </mesh>
      </group>
    </group>
  )
}

function RouteLine({ route }: { route: Route }) {
  const pts = route.stops.map(placeXY).filter(Boolean) as [number, number][]
  return (
    <>
      {pts.slice(1).map((b, i) => (
        <Segment key={i} a={pts[i]} b={b} kind={route.kind} />
      ))}
    </>
  )
}

function Segment({ a, b, kind }: { a: [number, number]; b: [number, number]; kind: Route['kind'] }) {
  const ref = useRef<any>(null) // eslint-disable-line @typescript-eslint/no-explicit-any
  const len = Math.hypot(b[0] - a[0], b[1] - a[1])
  const still = reducedMotion()
  useFrame((_, dt) => {
    if (!still && ref.current?.material) ref.current.material.dashOffset -= dt * 0.8
  })
  return (
    <QuadraticBezierLine
      ref={ref}
      start={[a[0], 0.3, a[1]]}
      end={[b[0], 0.3, b[1]]}
      mid={[(a[0] + b[0]) / 2, 0.3 + Math.min(4, len * 0.35), (a[1] + b[1]) / 2]}
      color={ROUTE_COLOR[kind]}
      lineWidth={kind === 'letter' ? 2 : 2.6}
      dashed
      dashSize={kind === 'letter' ? 0.25 : 0.6}
      gapSize={kind === 'letter' ? 0.25 : 0.15}
    />
  )
}
