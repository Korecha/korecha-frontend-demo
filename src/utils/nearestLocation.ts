import type { Location } from '../types'

function toRad(deg: number) {
  return (deg * Math.PI) / 180
}

/** Great-circle distance in kilometres. */
export function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const R = 6371
  const dLat = toRad(b.lat - a.lat)
  const dLng = toRad(b.lng - a.lng)
  const lat1 = toRad(a.lat)
  const lat2 = toRad(b.lat)
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

/** Nearest active location with coordinates (for map tap → catalog id). */
export function nearestLocation(
  lat: number,
  lng: number,
  locations: Location[],
  maxKm = 80,
): Location | null {
  const candidates = locations.filter(
    (loc) => loc.isActive !== false && loc.coordinates?.lat != null && loc.coordinates?.lng != null,
  )
  if (candidates.length === 0) return null

  let best: Location | null = null
  let bestDist = Infinity
  for (const loc of candidates) {
    const d = distanceKm({ lat, lng }, loc.coordinates!)
    if (d < bestDist) {
      bestDist = d
      best = loc
    }
  }
  if (!best || bestDist > maxKm) return null
  return best
}