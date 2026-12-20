import { useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { LabelOverlay, LabelProjector, LabelSink, useOverlayRef, type Label3D } from './labels'
import type { Era, Evidence } from '../data/types'
import type { Pin } from '../map/eraPins'
import type { Route } from '../map/routes'
import type { StageMode } from '../store'
import { MapScene } from './MapScene'
import { RiverScene } from './RiverScene'
import { ArtifactScene } from './ArtifactScene'

interface Props {
  mode: StageMode
  era: Era
  pins: Pin[]
  routes: Route[]
  bounds: { cx: number; cy: number; w: number; h: number }
  onPin: (p: Pin) => void
  selected: string | null
  artifact: Evidence | null
  onEra: (id: string) => void
}

/** Lazily-loaded 3D stage. Three scenes share one canvas; only the active one is mounted. */
export default function Scene3D({ mode, era, pins, routes, bounds, onPin, selected, artifact, onEra }: Props) {
  const [labels, setLabels] = useState<Label3D[]>([])
  const overlay = useOverlayRef()
  return (
    <>
    <Canvas dpr={[1, 1.75]} camera={{ fov: 38, position: [7, 30, 24], near: 0.1, far: 400 }} gl={{ antialias: true }} aria-hidden>
      <LabelProjector overlay={overlay} />
      <LabelSink.Provider value={setLabels}>
      <color attach="background" args={[mode === 'artifact' ? '#141b2c' : '#0f1626']} />
      {mode === 'map' && <MapScene era={era} pins={pins} routes={routes} bounds={bounds} onPin={onPin} selected={selected} />}
      {mode === 'river' && <RiverScene era={era} onEra={onEra} />}
      {mode === 'artifact' && artifact && <ArtifactScene artifact={artifact} />}
      </LabelSink.Provider>
    </Canvas>
    <LabelOverlay labels={labels} overlay={overlay} />
    </>
  )
}
