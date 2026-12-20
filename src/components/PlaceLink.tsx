import { MapPin } from 'lucide-react'
import { places } from '../data/places'
import { useUI } from '../store'

/**
 * A place name under an event. Hovering lights its pin; clicking selects the pin on the map
 * and opens its list. `onShow` lets the scroll layout bring the map into view first.
 */
export function PlaceLink({ id, onShow }: { id: string | undefined; onShow?: () => void }) {
  const setHoverPlace = useUI((s) => s.setHoverPlace)
  const setMapPlace = useUI((s) => s.setMapPlace)
  if (!id || !places[id]) return null
  const name = places[id].name
  return (
    <button
      className="place-link"
      aria-label={`Show ${name} on the map`}
      title={`Show ${name} on the map`}
      onMouseEnter={() => setHoverPlace(id)}
      onMouseLeave={() => setHoverPlace(null)}
      onFocus={() => setHoverPlace(id)}
      onBlur={() => setHoverPlace(null)}
      onClick={() => {
        setMapPlace(id)
        onShow?.()
      }}
    >
      <MapPin size={13} aria-hidden /> {name}
    </button>
  )
}
