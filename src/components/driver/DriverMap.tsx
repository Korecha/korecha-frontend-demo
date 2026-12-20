import { useEffect } from 'react'
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import type { Location } from '../../types'

const CORRIDOR_CENTER: [number, number] = [8.98, 38.76]

function MapRecenter({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  useEffect(() => {
    map.setView(center, zoom, { animate: false })
  }, [center, zoom, map])
  return null
}

const liveIcon = L.divIcon({
  className: '',
  html: '<div class="driver-live-marker"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
})

const routeIcon = L.divIcon({
  className: '',
  html: '<div style="width:12px;height:12px;border-radius:9999px;background:#10b981;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,.2)"></div>',
  iconSize: [12, 12],
  iconAnchor: [6, 6],
})

interface DriverMapProps {
  driverPosition?: { lat: number; lng: number } | null
  routeLocations?: Location[]
  track?: { lat: number; lng: number }[]
  isLive?: boolean
  className?: string
  interactive?: boolean
  onPick?: (lat: number, lng: number) => void
  corridorView?: boolean
}

function MapPickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(event) {
      onPick(event.latlng.lat, event.latlng.lng)
    },
  })
  return null
}

export function DriverMap({
  driverPosition,
  routeLocations = [],
  track = [],
  isLive = false,
  className = 'h-full w-full',
  interactive = true,
  onPick,
  corridorView = false,
}: DriverMapProps) {
  const center: [number, number] = corridorView
    ? CORRIDOR_CENTER
    : driverPosition
      ? [driverPosition.lat, driverPosition.lng]
      : CORRIDOR_CENTER
  const zoom = corridorView || !driverPosition ? 7 : 13

  return (
    <div className={`overflow-hidden rounded-2xl ${className}`}>
      <MapContainer
        center={center}
        zoom={zoom}
        scrollWheelZoom={interactive}
        dragging={interactive}
        zoomControl={interactive}
        className="h-full w-full"
        style={{ minHeight: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapRecenter center={center} zoom={zoom} />
        {onPick && <MapPickHandler onPick={onPick} />}
        {track.length >= 2 && (
          <Polyline
            positions={track.map((p) => [p.lat, p.lng] as [number, number])}
            pathOptions={{ color: '#2563eb', weight: 4, opacity: 0.75 }}
          />
        )}
        {driverPosition && isLive && (
          <Marker position={[driverPosition.lat, driverPosition.lng]} icon={liveIcon}>
            <Popup>You are live on the map</Popup>
          </Marker>
        )}
        {routeLocations.map((loc) => {
          if (loc.coordinates?.lat == null || loc.coordinates?.lng == null) return null
          return (
            <Marker
              key={loc.id}
              position={[loc.coordinates.lat, loc.coordinates.lng]}
              icon={routeIcon}
            >
              <Popup>
                <span className="font-semibold">{loc.name}</span>
                <br />
                <span className="text-xs text-slate-500">{loc.region}</span>
              </Popup>
            </Marker>
          )
        })}
      </MapContainer>
    </div>
  )
}
