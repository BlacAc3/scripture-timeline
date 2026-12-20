import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useThree } from '@react-three/fiber'
import { OrbitControls, ContactShadows, RoundedBox } from '@react-three/drei'
import type { Evidence } from '../data/types'
import { reducedMotion } from '../store'

/**
 * Simplified procedural models (no scans or licensed assets). Each shows the object's *form*:
 * a stone stele, a clay cylinder, a hexagonal prism, a scroll, a codex, a papyrus scrap, a sherd,
 * a limestone block, or a tiny silver amulet. The UI labels them as illustrations.
 */

function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
}
function hash(s: string) {
  let h = 7
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 2147483647
  return h || 1
}

type Style = 'carved' | 'cuneiform' | 'ink' | 'latin'
function surfaceTexture(seed: string, base: string, style: Style, opts: { cols?: number; text?: string[] } = {}) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 512
  const g = c.getContext('2d')!
  const r = rng(hash(seed))
  g.fillStyle = base
  g.fillRect(0, 0, 512, 512)
  // grain
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '0,0,0'},${r() * 0.07})`
    g.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1 + r() * 3)
  }
  if (style === 'latin' && opts.text) {
    g.fillStyle = 'rgba(30,24,18,0.75)'
    g.font = '600 46px Georgia, serif'
    g.textAlign = 'center'
    opts.text.forEach((t, i) => g.fillText(t, 256, 170 + i * 80))
  } else {
    const cols = opts.cols ?? 1
    const colW = 460 / cols
    for (let col = 0; col < cols; col++) {
      for (let y = 40; y < 480; y += style === 'cuneiform' ? 22 : 26) {
        let x = 26 + col * colW
        const end = x + colW - 18
        while (x < end) {
          const w = style === 'cuneiform' ? 5 + r() * 6 : 6 + r() * 10
          if (style === 'cuneiform') {
            g.fillStyle = 'rgba(40,24,10,0.55)'
            g.beginPath()
            g.moveTo(x, y)
            g.lineTo(x + w, y - 4)
            g.lineTo(x + w, y + 4)
            g.fill()
          } else if (style === 'carved') {
            g.strokeStyle = 'rgba(0,0,0,0.55)'
            g.lineWidth = 2.2
            g.beginPath()
            g.moveTo(x, y - 6 + r() * 4)
            g.lineTo(x + w * 0.6, y + 6 - r() * 4)
            g.stroke()
            g.strokeStyle = 'rgba(255,255,255,0.12)'
            g.beginPath()
            g.moveTo(x + 1, y - 5)
            g.lineTo(x + w * 0.6 + 1, y + 7)
            g.stroke()
          } else {
            g.fillStyle = 'rgba(25,18,12,0.7)'
            g.fillRect(x, y - 5 + r() * 2, w * 0.6, 2 + r() * 3)
          }
          x += w + (r() < 0.14 ? 9 : 2)
        }
      }
    }
  }
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

const INSCRIPTION: Record<string, string[]> = {
  pilate: ['[...]S TIBERIEVM', '[...PON]TIVS PILATVS', '[...PRAEF]ECTVS IVDA[EAE]'],
}

function Model({ a }: { a: Evidence }) {
  const m = useMemo(() => {
    switch (a.model) {
      case 'stele': {
        const shape = new THREE.Shape()
        shape.moveTo(-0.7, -1.4)
        shape.lineTo(0.7, -1.4)
        shape.lineTo(0.7, 0.8)
        shape.absarc(0, 0.8, 0.7, 0, Math.PI, false)
        shape.lineTo(-0.7, -1.4)
        const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.32, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 3 })
        geo.center()
        // planar UVs from x/y so the inscription faces the viewer
        const pos = geo.attributes.position
        const uv = new Float32Array(pos.count * 2)
        for (let i = 0; i < pos.count; i++) {
          uv[i * 2] = (pos.getX(i) + 0.75) / 1.5
          uv[i * 2 + 1] = (pos.getY(i) + 1.45) / 2.9
        }
        geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
        const map = surfaceTexture(a.id, a.id === 'merneptah' ? '#3b3a3c' : '#2c2a2b', 'carved', { cols: 1 })
        return <mesh geometry={geo}><meshStandardMaterial map={map} roughness={0.55} metalness={0.05} /></mesh>
      }
      case 'cylinder': {
        const pts = Array.from({ length: 12 }, (_, i) => {
          const t = i / 11
          return new THREE.Vector2(0.42 + Math.sin(t * Math.PI) * 0.12, t * 1.9 - 0.95)
        })
        const geo = new THREE.LatheGeometry(pts, 48)
        const map = surfaceTexture(a.id, '#b89a72', 'cuneiform', { cols: 1 })
        map.wrapS = THREE.RepeatWrapping
        map.repeat.set(2, 1)
        return <mesh geometry={geo} rotation={[0, 0, Math.PI / 2]}><meshStandardMaterial map={map} roughness={0.95} /></mesh>
      }
      case 'prism': {
        const map = surfaceTexture(a.id, '#a9895d', 'cuneiform', { cols: 1 })
        return <mesh><cylinderGeometry args={[0.5, 0.52, 2.2, 6, 1]} /><meshStandardMaterial map={map} roughness={0.95} flatShading /></mesh>
      }
      case 'scroll': {
        const sheet = new THREE.PlaneGeometry(2.6, 1.1, 40, 1)
        const p = sheet.attributes.position
        for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin((p.getX(i) / 2.6) * Math.PI * 2) * 0.06)
        sheet.computeVertexNormals()
        const map = surfaceTexture(a.id, '#d8c49a', 'ink', { cols: 3 })
        return (
          <group>
            <mesh geometry={sheet}><meshStandardMaterial map={map} side={THREE.DoubleSide} roughness={0.9} /></mesh>
            {[-1.42, 1.42].map((x) => (
              <mesh key={x} position={[x, 0, 0.05]}><cylinderGeometry args={[0.16, 0.16, 1.12, 24]} /><meshStandardMaterial color="#c4ad80" roughness={0.9} /></mesh>
            ))}
          </group>
        )
      }
      case 'codex': {
        const map = surfaceTexture(a.id, '#e6d6b0', 'ink', { cols: 2 })
        return (
          <group rotation={[-0.35, 0, 0]}>
            {[-1, 1].map((s) => (
              <group key={s} rotation={[0, s * -0.12, 0]}>
                <RoundedBox args={[1.1, 1.3, 0.16]} radius={0.02} position={[s * 0.56, 0, 0]}>
                  <meshStandardMaterial color="#efe3c6" roughness={0.9} />
                </RoundedBox>
                <mesh position={[s * 0.56, 0, 0.081]}>
                  <planeGeometry args={[1.02, 1.22]} />
                  <meshStandardMaterial map={map} roughness={0.9} />
                </mesh>
                <mesh position={[s * 0.58, 0, -0.1]}>
                  <boxGeometry args={[1.16, 1.36, 0.04]} />
                  <meshStandardMaterial color="#5a2a1c" roughness={0.7} />
                </mesh>
              </group>
            ))}
          </group>
        )
      }
      case 'papyrus':
      case 'tablet': {
        const r = rng(hash(a.id))
        const shape = new THREE.Shape()
        const n = 14
        for (let i = 0; i < n; i++) {
          const ang = (i / n) * Math.PI * 2
          const rad = 0.7 + r() * 0.28
          const x = Math.cos(ang) * rad * (a.model === 'papyrus' ? 0.8 : 1)
          const y = Math.sin(ang) * rad
          if (i === 0) shape.moveTo(x, y)
          else shape.lineTo(x, y)
        }
        const geo = new THREE.ExtrudeGeometry(shape, { depth: a.model === 'papyrus' ? 0.02 : 0.12, bevelEnabled: a.model === 'tablet', bevelSize: 0.03, bevelThickness: 0.03 })
        geo.center()
        const pos = geo.attributes.position
        const uv = new Float32Array(pos.count * 2)
        for (let i = 0; i < pos.count; i++) {
          uv[i * 2] = (pos.getX(i) + 1) / 2
          uv[i * 2 + 1] = (pos.getY(i) + 1) / 2
        }
        geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
        const map = surfaceTexture(a.id, a.model === 'papyrus' ? '#c9ab72' : '#b5774e', 'ink', { cols: 1 })
        return <mesh geometry={geo}><meshStandardMaterial map={map} roughness={0.95} /></mesh>
      }
      case 'inscription': {
        const latin = INSCRIPTION[a.id]
        const map = surfaceTexture(a.id, '#cfc5ad', latin ? 'latin' : 'carved', { cols: 1, text: latin })
        return (
          <RoundedBox args={[2.2, 1.6, 0.5]} radius={0.06}>
            <meshStandardMaterial attach="material-0" color="#c9bfa6" roughness={0.9} />
            <meshStandardMaterial attach="material-1" color="#c9bfa6" roughness={0.9} />
            <meshStandardMaterial attach="material-2" color="#c9bfa6" roughness={0.9} />
            <meshStandardMaterial attach="material-3" color="#c9bfa6" roughness={0.9} />
            <meshStandardMaterial attach="material-4" map={map} roughness={0.85} />
            <meshStandardMaterial attach="material-5" color="#c9bfa6" roughness={0.9} />
          </RoundedBox>
        )
      }
      case 'amulet':
        return (
          <group scale={1.6}>
            <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.18, 0.18, 0.9, 32, 1, true]} /><meshStandardMaterial color="#c9ccd1" metalness={0.9} roughness={0.32} side={THREE.DoubleSide} /></mesh>
            <mesh rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[0.13, 0.13, 0.9, 32, 1, true]} /><meshStandardMaterial color="#8e9196" metalness={0.8} roughness={0.5} side={THREE.DoubleSide} /></mesh>
          </group>
        )
    }
  }, [a])
  return m
}

export function ArtifactScene({ artifact }: { artifact: Evidence }) {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} color="#fff1d6" />
      <directionalLight position={[-4, 2, -3]} intensity={0.6} color="#8aa0d8" />
      <Fit key={artifact.id}>
        <Model a={artifact} />
      </Fit>
      <ContactShadows position={[0, -0.9, 0]} opacity={0.55} scale={8} blur={2.6} far={3} />
      <OrbitControls makeDefault autoRotate={!reducedMotion()} autoRotateSpeed={0.8} enablePan={false} minDistance={2.5} maxDistance={9} target={[0, 0.2, 0]} />
      <SetCam />
    </>
  )
}

/** Scales any model to fit a ~2.2 box standing on the shadow plane, so tall prisms and tiny amulets frame alike. */
function Fit({ children }: { children: React.ReactNode }) {
  const outer = useRef<THREE.Group>(null)
  const inner = useRef<THREE.Group>(null)
  useLayoutEffect(() => {
    const o = outer.current
    const i = inner.current
    if (!o || !i) return
    i.position.set(0, 0, 0)
    o.scale.setScalar(1)
    const box = new THREE.Box3().setFromObject(i)
    const size = box.getSize(new THREE.Vector3())
    const k = Math.min(2.2 / Math.max(size.y, 1e-3), 2.2 / Math.max(size.x, size.z, 1e-3))
    const c = box.getCenter(new THREE.Vector3())
    i.position.set(-c.x, -c.y, -c.z)
    o.scale.setScalar(k)
    o.position.set(0, -0.85 + (size.y * k) / 2, 0)
  }, [])
  return (
    <group ref={outer}>
      <group ref={inner}>{children}</group>
    </group>
  )
}

/** Puts the camera at a sensible spot for artifact viewing whenever the scene mounts. */
function SetCam() {
  const camera = useThree((s) => s.camera)
  useEffect(() => {
    camera.position.set(0, 0.8, 5.6)
    camera.lookAt(0, 0.2, 0)
  }, [camera])
  return null
}
