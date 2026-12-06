import { useEffect, useMemo, useState } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import { getCurrentPositionReliable, getGeoErrorMessage } from '../../utils/geolocation'
import { nearestLocation } from '../../utils/nearestLocation'
import type { Location } from '../../types'

const CORRIDOR_CENTER: [number, number] = [8.98, 38.76]

export interface MapPoint {
  label: string
  coordinates: { lat: number; lng: number }
  locationId?: string
}

const pickupIcon = L.divIcon({
  className: '',
  html: `<div class="job-map-pin job-map-pin-pickup"><span></span></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
})

const deliveryIcon = L.divIcon({
  className: '',
  html: `<div class="job-map-pin job-map-pin-delivery"><span></span></div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
})

function hubIcon(type: string) {
  const port = type === 'PORT' || type === 'DRY_PORT'
  return L.divIcon({
    className: '',
    html: `<div class="job-map-hub ${port ? 'job-map-hub-port' : ''}"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
  })
}

function MapClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onClick(e.latlng.lat, e.latlng.lng)
    },
  })
  return null
}

function FitRouteBounds({ pickup, delivery }: { pickup: MapPoint | null; delivery: MapPoint | null }) {
  const map = useMap()
  useEffect(() => {
    const points: [number, number][] = []
    if (pickup) points.push([pickup.coordinates.lat, pickup.coordinates.lng])
    if (delivery) points.push([delivery.coordinates.lat, delivery.coordinates.lng])
    if (points.length === 1) {
      map.flyTo(points[0], 11, { duration: 0.65 })
    } else if (points.length === 2) {
      map.fitBounds(L.latLngBounds(points), { padding: [56, 56], maxZoom: 11 })
    }
  }, [pickup, delivery, map])
  return null
}

interface JobLocationPickerProps {
  pickup: MapPoint | null
  delivery: MapPoint | null
  activeMode: 'pickup' | 'delivery'
  onModeChange: (mode: 'pickup' | 'delivery') => void
  onLocationPicked: (mode: 'pickup' | 'delivery', location: Location) => void
  onSnapNote?: (message: string | null) => void
  presetLocations?: Location[]
  className?: string
}

export function JobLocationPicker({
  pickup,
  delivery,
  activeMode,
  onModeChange,
  onLocationPicked,
  onSnapNote,
  presetLocations = [],
  className = 'h-[min(52vh,420px)] min-h-[260px]',
}: JobLocationPickerProps) {
  const [locating, setLocating] = useState(false)
  const [geoError, setGeoError] = useState<string | null>(null)

  const hubs = useMemo(
    () =>
      presetLocations.filter(
        (loc) => loc.coordinates?.lat != null && loc.coordinates?.lng != null && loc.isActive !== false,
      ),
    [presetLocations],
  )

  const routeLine = useMemo(() => {
    if (!pickup || !delivery) return null
    return [
      [pickup.coordinates.lat, pickup.coordinates.lng] as [number, number],
      [delivery.coordinates.lat, delivery.coordinates.lng] as [number, number],
    ]
  }, [pickup, delivery])

  const pickFromCoords = (mode: 'pickup' | 'delivery', lat: number, lng: number) => {
    const match = nearestLocation(lat, lng, presetLocations)
    if (match) {
      onSnapNote?.(
        match.name
          ? `Set ${mode} to ${match.name}`
          : null,
      )
      onLocationPicked(mode, match)
      return
    }
    onSnapNote?.('Tap a hub marker or pick a location from search — custom map pins are not supported yet.')
  }

  const handleUseCurrentLocation = async () => {
    setLocating(true)
    setGeoError(null)
    try {
      const pos = await getCurrentPositionReliable()
      pickFromCoords(activeMode, pos.coords.latitude, pos.coords.longitude)
    } catch (err) {
      if (err instanceof GeolocationPositionError) {
        setGeoError(getGeoErrorMessage(err))
      } else {
        setGeoError(err instanceof Error ? err.message : 'Could not get your location')
      }
    } finally {
      setLocating(false)
    }
  }

  return (
    <div className="space-y-3">
      <div
        className={`job-map-shell relative overflow-hidden rounded-3xl border border-slate-200/80 bg-slate-900 shadow-xl shadow-blue-900/10 ring-1 ring-blue-100/50 ${className}`}
      >
        <div className="pointer-events-none absolute inset-0 z-[1001] rounded-3xl ring-1 ring-inset ring-white/10" />

        <div className="absolute inset-x-0 top-0 z-[1000] flex gap-2 p-3">
          <button
            type="button"
            onClick={() => onModeChange('pickup')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold shadow-lg backdrop-blur-md transition ${
              activeMode === 'pickup'
                ? 'bg-korecha-primary text-white ring-2 ring-blue-300/80'
                : 'bg-white/92 text-slate-700 hover:bg-white'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${pickup ? 'bg-emerald-300' : 'bg-slate-300'}`}
              aria-hidden
            />
            {pickup ? pickup.label : 'Set pickup'}
          </button>
          <button
            type="button"
            onClick={() => onModeChange('delivery')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-2xl px-3 py-2.5 text-sm font-semibold shadow-lg backdrop-blur-md transition ${
              activeMode === 'delivery'
                ? 'bg-amber-500 text-white ring-2 ring-amber-300/80'
                : 'bg-white/92 text-slate-700 hover:bg-white'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${delivery ? 'bg-emerald-300' : 'bg-slate-300'}`}
              aria-hidden
            />
            {delivery ? delivery.label : 'Set delivery'}
          </button>
        </div>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="absolute bottom-16 right-3 z-[1000] flex items-center gap-1.5 rounded-2xl bg-white/95 px-3 py-2.5 text-xs font-semibold text-slate-800 shadow-lg ring-1 ring-slate-200/80 transition hover:bg-white disabled:opacity-70"
        >
          <svg className="h-4 w-4 text-korecha-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          {locating ? 'Locating…' : 'Near me'}
        </button>

        {geoError && (
          <p className="absolute inset-x-3 bottom-14 z-[1000] rounded-xl bg-red-50/95 px-3 py-2 text-center text-xs font-medium text-red-700 ring-1 ring-red-200">
            {geoError}
          </p>
        )}

        <p className="pointer-events-none absolute inset-x-0 bottom-0 z-[1000] bg-gradient-to-t from-slate-950/75 via-slate-900/40 to-transparent px-4 pb-3 pt-10 text-center text-xs font-medium text-white/90">
          Tap the map or a hub — we snap to the nearest corridor location
        </p>

        <MapContainer center={CORRIDOR_CENTER} zoom={7} scrollWheelZoom className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          <MapClickHandler onClick={(lat, lng) => pickFromCoords(activeMode, lat, lng)} />
          <FitRouteBounds pickup={pickup} delivery={delivery} />

          {routeLine && (
            <>
              <Polyline
                positions={routeLine}
                pathOptions={{
                  color: '#1e40af',
                  weight: 6,
                  opacity: 0.15,
                  lineCap: 'round',
                }}
              />
              <Polyline
                positions={routeLine}
                pathOptions={{
                  color: '#2563eb',
                  weight: 3,
                  opacity: 0.85,
                  dashArray: '10 14',
                  lineCap: 'round',
                }}
              />
            </>
          )}

          {hubs.map((loc) => (
            <Marker
              key={loc.id}
              position={[loc.coordinates!.lat, loc.coordinates!.lng]}
              icon={hubIcon(loc.type)}
              eventHandlers={{
                click: () => onLocationPicked(activeMode, loc),
              }}
            >
              <Popup className="job-map-popup">
                <button
                  type="button"
                  className="text-left text-sm font-semibold text-korecha-primary hover:underline"
                  onClick={() => onLocationPicked(activeMode, loc)}
                >
                  {activeMode === 'pickup' ? 'Pickup at' : 'Deliver to'} {loc.name}
                </button>
                <p className="mt-1 text-xs text-slate-500">
                  {loc.type.replace(/_/g, ' ')} · {loc.region.replace(/_/g, ' ')}
                </p>
              </Popup>
            </Marker>
          ))}

          {pickup && (
            <Marker position={[pickup.coordinates.lat, pickup.coordinates.lng]} icon={pickupIcon}>
              <Popup>
                <span className="font-semibold text-korecha-primary">Pickup</span>
                <p className="text-xs text-slate-600">{pickup.label}</p>
              </Popup>
            </Marker>
          )}

          {delivery && (
            <Marker position={[delivery.coordinates.lat, delivery.coordinates.lng]} icon={deliveryIcon}>
              <Popup>
                <span className="font-semibold text-amber-700">Delivery</span>
                <p className="text-xs text-slate-600">{delivery.label}</p>
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      {hubs.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="w-full text-xs font-semibold uppercase tracking-wide text-slate-500">
            Quick hubs
          </span>
          {hubs.slice(0, 12).map((loc) => {
            const isPickup = pickup?.locationId === loc.id
            const isDelivery = delivery?.locationId === loc.id
            return (
              <button
                key={loc.id}
                type="button"
                onClick={() => onLocationPicked(activeMode, loc)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ring-1 ${
                  isPickup
                    ? 'bg-blue-100 text-blue-800 ring-blue-200'
                    : isDelivery
                      ? 'bg-amber-100 text-amber-900 ring-amber-200'
                      : 'bg-white text-slate-700 ring-slate-200 hover:bg-slate-50'
                }`}
              >
                {loc.name}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}