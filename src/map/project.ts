import { places } from '../data/places'

/** Simple equirectangular projection centred on the eastern Mediterranean (1 unit ≈ 1° latitude). */
const LNG0 = 28
const LAT0 = 36
const K = Math.cos((LAT0 * Math.PI) / 180)

export function project(lng: number, lat: number): [number, number] {
  return [(lng - LNG0) * K, -(lat - LAT0)]
}

export function placeXY(id: string): [number, number] | null {
  const p = places[id]
  return p ? project(p.lng, p.lat) : null
}
