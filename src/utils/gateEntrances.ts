import { useEffect, type Dispatch, type SetStateAction } from 'react'
import type { GateEntrance } from '../types'

/** API may return populated location as `{ id }` or legacy `{ _id }` from Mongo. */
export function gateLocationId(gate: GateEntrance): string | null {
  const raw = gate.locationId
  if (!raw) return null
  if (typeof raw === 'string') return raw
  const id = raw.id ?? (raw as { _id?: string })._id
  return id != null ? String(id) : null
}

export function normalizeRefId(id: string | { id?: string; _id?: string } | null | undefined): string {
  if (id == null) return ''
  if (typeof id === 'string') return id
  const resolved = id.id ?? id._id
  return resolved != null ? String(resolved) : ''
}

/** Gates for a corridor location: location-specific first; otherwise org-wide (no location). */
export function gatesForLocation(gates: GateEntrance[], locationId: string): GateEntrance[] {
  if (!locationId) return []
  const loc = normalizeRefId(locationId)
  const atLocation = gates.filter((gate) => gateLocationId(gate) === loc)
  if (atLocation.length) {
    return [...atLocation].sort((a, b) => a.name.localeCompare(b.name))
  }
  const orgWide = gates.filter((gate) => !gateLocationId(gate))
  return [...orgWide].sort((a, b) => a.name.localeCompare(b.name))
}

export function isGateValidForLocation(
  gateId: string,
  gates: GateEntrance[],
  locationId: string,
): boolean {
  if (!gateId || !locationId) return false
  return gatesForLocation(gates, locationId).some((gate) => gate.id === gateId)
}

/** Prefer a gate named like "Main gate"; otherwise lowest fee, then first alphabetically. */
export function defaultGateIdForLocation(gates: GateEntrance[], locationId: string): string {
  const options = gatesForLocation(gates, locationId)
  if (!options.length) return ''
  const main = options.find((gate) => /main gate/i.test(gate.name))
  if (main) return main.id
  const byFee = [...options].sort((a, b) => a.feeEtb - b.feeEtb || a.name.localeCompare(b.name))
  return byFee[0].id
}

type GateFormSlice = {
  pickupLocationId: string
  deliveryLocationId: string
  pickupGateId: string
  deliveryGateId: string
}

export function gateIdsAfterPickupLocationChange(
  gates: GateEntrance[],
  pickupLocationId: string,
): Pick<GateFormSlice, 'pickupLocationId' | 'pickupGateId'> {
  return {
    pickupLocationId,
    pickupGateId: pickupLocationId ? defaultGateIdForLocation(gates, pickupLocationId) : '',
  }
}

export function gateIdsAfterDeliveryLocationChange(
  gates: GateEntrance[],
  deliveryLocationId: string,
): Pick<GateFormSlice, 'deliveryLocationId' | 'deliveryGateId'> {
  return {
    deliveryLocationId,
    deliveryGateId: deliveryLocationId ? defaultGateIdForLocation(gates, deliveryLocationId) : '',
  }
}

/** After gates load (or location changes), keep a valid selection or apply the default gate. */
export function useAutoDefaultGateEntrances<T extends GateFormSlice>(
  gates: GateEntrance[],
  pickupLocationId: string,
  deliveryLocationId: string,
  setForm: Dispatch<SetStateAction<T>>,
) {
  useEffect(() => {
    if (!gates.length) return
    setForm((prev) => {
      const next = { ...prev }
      let changed = false

      if (pickupLocationId) {
        if (!isGateValidForLocation(prev.pickupGateId, gates, pickupLocationId)) {
          const id = defaultGateIdForLocation(gates, pickupLocationId)
          if (id !== prev.pickupGateId) {
            next.pickupGateId = id
            changed = true
          }
        }
      } else if (prev.pickupGateId) {
        next.pickupGateId = ''
        changed = true
      }

      if (deliveryLocationId) {
        if (!isGateValidForLocation(prev.deliveryGateId, gates, deliveryLocationId)) {
          const id = defaultGateIdForLocation(gates, deliveryLocationId)
          if (id !== prev.deliveryGateId) {
            next.deliveryGateId = id
            changed = true
          }
        }
      } else if (prev.deliveryGateId) {
        next.deliveryGateId = ''
        changed = true
      }

      return changed ? next : prev
    })
  }, [gates, pickupLocationId, deliveryLocationId, setForm])
}