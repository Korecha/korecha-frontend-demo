import { api } from './client'
import type {
  AvailabilityPosting,
  DriverProfile,
  FleetProfile,
  LoadMatchOffer,
  LoadMatchOfferStatus,
  Location,
  Truck,
  TruckType,
  User,
  Shipment,
  ShipmentLeg,
  TrackingEvent,
} from '../types'

export function getFleetProfile() {
  return api<{
    data: {
      user: User
      profile: FleetProfile
      driverCount: number
      truckCount: number
    }
  }>('/api/fleet/profile')
}

export function listFleetLocations() {
  return api<{ data: Location[] }>('/api/fleet/locations')
}

export function listFleetTruckTypes() {
  return api<{ data: TruckType[] }>('/api/fleet/truck-types')
}

export function listFleetDrivers() {
  return api<{ data: (DriverProfile & { user: User })[] }>('/api/fleet/drivers')
}

export function createFleetDriver(form: FormData) {
  return api<{ data: { user: User; profile: DriverProfile & { user: User } } }>(
    '/api/fleet/drivers',
    {
      method: 'POST',
      body: form,
    },
  )
}

export function listFleetTrucks() {
  return api<{ data: Truck[] }>('/api/fleet/trucks')
}

export function reviewFleetTruck(
  id: string,
  body: { status: 'APPROVED' | 'REJECTED'; rejectionReason?: string },
) {
  return api<{ data: Truck }>(`/api/fleet/trucks/${id}/review`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function setFleetTruckAvailability(id: string, available: boolean) {
  return api<{ data: Truck }>(`/api/fleet/trucks/${id}/availability`, {
    method: 'PATCH',
    body: JSON.stringify({ available }),
  })
}

export function listMatchOffers(params?: { status?: LoadMatchOfferStatus | string }) {
  const qs = params?.status ? `?status=${encodeURIComponent(params.status)}` : ''
  return api<{
    data: {
      offers: LoadMatchOffer[]
      aggregation?: { count?: number; trucksNeededTotal?: number }
    }
  }>(`/api/fleet/match-offers${qs}`)
}

export function viewMatchOffer(id: string) {
  return api<{ data: LoadMatchOffer }>(`/api/fleet/match-offers/${id}/view`, {
    method: 'POST',
  })
}

export function declineMatchOffer(id: string) {
  return api<{ data: LoadMatchOffer }>(`/api/fleet/match-offers/${id}/decline`, {
    method: 'POST',
  })
}

export function assignMatchOffer(id: string, body: { truckId: string; driverId: string }) {
  return api<{ data: LoadMatchOffer }>(`/api/fleet/match-offers/${id}/assign`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function listAvailabilityPostings() {
  return api<{ data: AvailabilityPosting[] }>('/api/fleet/availability-postings')
}

export function createAvailabilityPosting(body: {
  truckId?: string
  originLocationId: string
  availableFrom: string
  availableTo: string
}) {
  return api<{ data: AvailabilityPosting }>('/api/fleet/availability-postings', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function listFleetContainerStatus() {
  return api<{ data: Shipment[] }>('/api/fleet/containers/status')
}

export function listFleetDispatch() {
  return api<{ data: import('../types').FleetDispatchResponse }>('/api/fleet-manager/dispatch-timelines')
}

export function listFleetShipments() {
  return api<{ data: Shipment[] }>('/api/fleet-manager/shipments')
}

export function getFleetShipment(id: string) {
  return api<{ data: Shipment }>(`/api/fleet-manager/shipments/${id}`)
}

export function getShipmentLegTracking(shipmentId: string, legId: string) {
  return api<{ data: { events: TrackingEvent[] } }>(
    `/api/fleet-manager/shipments/${shipmentId}/legs/${legId}/tracking`,
  )
}

export function addFleetShipmentLeg(
  id: string,
  body: {
    fromLocationId?: string
    toLocationId: string
    truckId: string
    driverId: string
  },
) {
  return api<{ data: { leg: ShipmentLeg; shipment: Shipment } }>(
    `/api/fleet-manager/shipments/${id}/legs`,
    {
      method: 'POST',
      body: JSON.stringify(body),
    },
  )
}

export function updateShipmentContainer(
  id: string,
  body: { containerId: string | null } | { containerNumber: string },
) {
  return api<{ data: Shipment }>(`/api/fleet-manager/shipments/${id}/container`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}

export function getShipmentPayment(shipmentId: string) {
  return api<{ data: import('../types').Payment }>(
    `/api/fleet-manager/shipments/${shipmentId}/payment`,
  )
}
