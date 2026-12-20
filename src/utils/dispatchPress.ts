import { pressDriverDispatch } from '../api/driver'
import { getFreshPosition } from './geolocation'
import type { DispatchAction } from '../types'

export const DISPATCH_BUTTON_LABELS: Record<Exclude<DispatchAction, 'photo-complete'>, string> = {
  'start-drive': 'Start Drive to Pickup',
  'arrive-origin': 'Arrived at Pickup',
  'depart-origin': 'Loaded and Departed',
  'arrive-destination': 'Unloaded at Destination',
}

export function isDispatchPress(
  action: DispatchAction | null | undefined,
): action is Exclude<DispatchAction, 'photo-complete'> {
  return (
    action === 'start-drive' ||
    action === 'arrive-origin' ||
    action === 'depart-origin' ||
    action === 'arrive-destination'
  )
}

export async function pressDispatchWithLocation(
  legId: string,
  action: Exclude<DispatchAction, 'photo-complete'>,
) {
  const eventTimestamp = new Date().toISOString()
  let body: { lat?: number; lng?: number; accuracy?: number; eventTimestamp: string } = {
    eventTimestamp,
  }
  try {
    const position = await getFreshPosition()
    body = {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy,
      eventTimestamp,
    }
  } catch {
    // The press is still sent. The server stores it as unverified when the phone location is missing.
  }
  return pressDriverDispatch(legId, action, body)
}
