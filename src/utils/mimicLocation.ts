export interface MimicPoint {
  lat: number
  lng: number
  accuracy: number
  label: string
}

export interface MimicState {
  enabled: boolean
  point: MimicPoint
  moving: boolean
  trail: { lat: number; lng: number }[]
}

const STORAGE_KEY = 'korecha_mimic_location'

export const MIMIC_PLACES: MimicPoint[] = [
  { label: 'Port of Djibouti', lat: 11.5956, lng: 43.148, accuracy: 8 },
  { label: 'Modjo Dry Port', lat: 8.1579, lng: 39.1316, accuracy: 8 },
  { label: 'Kality Dry Port', lat: 8.9409796, lng: 38.7674735, accuracy: 8 },
  { label: 'Far from pickup', lat: 9.03, lng: 38.75, accuracy: 8 },
]

const DEFAULT_POINT = MIMIC_PLACES[0]

type Listener = (state: MimicState) => void

const listeners = new Set<Listener>()
let moveTimer: number | null = null

function readState(): MimicState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { enabled: false, point: DEFAULT_POINT, moving: false, trail: [] }
    const parsed = JSON.parse(raw) as Partial<MimicState>
    const point = parsed.point
    if (
      point &&
      typeof point.lat === 'number' &&
      typeof point.lng === 'number'
    ) {
      return {
        enabled: parsed.enabled === true,
        moving: false,
        point: {
          lat: point.lat,
          lng: point.lng,
          accuracy: typeof point.accuracy === 'number' ? point.accuracy : 8,
          label: point.label || 'Mimicked point',
        },
        trail: [],
      }
    }
  } catch {
    // Ignore a broken saved value and start from the default point.
  }
  return { enabled: false, point: DEFAULT_POINT, moving: false, trail: [] }
}

let state = readState()

function emit() {
  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ enabled: state.enabled, point: state.point }),
  )
  listeners.forEach((listener) => listener(state))
}

export function getMimicState(): MimicState {
  return state
}

export function subscribeMimic(listener: Listener): () => void {
  listeners.add(listener)
  listener(state)
  return () => listeners.delete(listener)
}

export function setMimicEnabled(enabled: boolean) {
  stopMimicMovement()
  state = { ...state, enabled, moving: false }
  emit()
}

export function setMimicPoint(point: MimicPoint) {
  state = { ...state, point, trail: [{ lat: point.lat, lng: point.lng }] }
  emit()
}

export function stopMimicMovement() {
  if (moveTimer != null) {
    window.clearInterval(moveTimer)
    moveTimer = null
  }
  if (state.moving) {
    state = { ...state, moving: false }
    emit()
  }
}

export function playMimicMovement(from: MimicPoint, to: MimicPoint, steps = 12, intervalMs = 400) {
  stopMimicMovement()
  state = {
    ...state,
    enabled: true,
    moving: true,
    point: from,
    trail: [{ lat: from.lat, lng: from.lng }],
  }
  emit()
  let step = 0
  moveTimer = window.setInterval(() => {
    step += 1
    const t = Math.min(1, step / steps)
    const point = {
      lat: from.lat + (to.lat - from.lat) * t,
      lng: from.lng + (to.lng - from.lng) * t,
      accuracy: 8,
      label: t < 1 ? `Moving toward ${to.label}` : to.label,
    }
    state = {
      ...state,
      moving: t < 1,
      point,
      trail: [...state.trail, { lat: point.lat, lng: point.lng }],
    }
    emit()
    if (t >= 1) stopMimicMovement()
  }, intervalMs)
}

export function mimicGeolocationPosition(): GeolocationPosition | null {
  if (!state.enabled) return null
  const { lat, lng, accuracy } = state.point
  return {
    coords: {
      latitude: lat,
      longitude: lng,
      accuracy,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
      toJSON() {
        return this
      },
    },
    timestamp: Date.now(),
    toJSON() {
      return this
    },
  } as GeolocationPosition
}
