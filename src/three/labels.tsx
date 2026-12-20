import { createContext, useContext, useEffect, useRef, type ReactNode, type RefObject } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'

/**
 * Screen-space labels for the 3D scenes.
 * Labels are ordinary DOM nodes rendered next to the <Canvas> (same React tree, no extra roots);
 * <LabelProjector> moves them every frame to follow their 3D anchor. This replaces drei <Html>,
 * whose per-label React roots crash on fast unmounts (era/mode switches).
 */
export interface Label3D {
  id: string
  pos: [number, number, number]
  text: ReactNode
  className?: string
  title?: string
  onClick?: () => void
}

export const LabelSink = createContext<(labels: Label3D[]) => void>(() => {})
/** Called from inside a scene to publish its labels to the overlay. */
export function useLabels(labels: Label3D[]) {
  const set = useContext(LabelSink)
  useEffect(() => {
    set(labels)
  }, [labels, set])
  useEffect(() => () => set([]), [set])
}

const v = new THREE.Vector3()
export function LabelProjector({ overlay }: { overlay: RefObject<HTMLDivElement | null> }) {
  const { camera, size } = useThree()
  useFrame(() => {
    const el = overlay.current
    if (!el) return
    for (const node of el.children as HTMLCollectionOf<HTMLElement>) {
      const p = node.dataset.p
      if (!p) continue
      const [x, y, z] = p.split(',').map(Number)
      v.set(x, y, z).project(camera)
      const off = v.z > 1 || Math.abs(v.x) > 1.2 || Math.abs(v.y) > 1.2
      node.style.visibility = off ? 'hidden' : 'visible'
      if (off) continue
      const sx = ((v.x + 1) / 2) * size.width
      const sy = ((1 - v.y) / 2) * size.height
      node.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`
      node.style.zIndex = String(Math.round((1 - v.z) * 1e5))
    }
  })
  return null
}

export function LabelOverlay({ labels, overlay }: { labels: Label3D[]; overlay: RefObject<HTMLDivElement | null> }) {
  return (
    <div className="labels3d" ref={overlay}>
      {labels.map((l) => (
        <button key={l.id} data-p={l.pos.join(',')} className={`label3d ${l.className ?? ''}`} onClick={l.onClick} title={l.title} tabIndex={-1} style={{ visibility: 'hidden' }}>
          {l.text}
        </button>
      ))}
    </div>
  )
}

export const useOverlayRef = () => useRef<HTMLDivElement>(null)
