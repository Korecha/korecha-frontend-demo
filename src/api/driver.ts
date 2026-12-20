import { api } from './client'
import type { DriverAvailability, DriverProfile, Location, Rating, Truck, User } from '../types'

export function getDriverProfile() {
  return api<{
    data: {
      user: User
      profile: DriverProfile
      stats: {
        truckCount: number
        pendingTruckCount: number
        pendingRequestCount: number
        activeJobCount: number
      }
      averageRating: number | null
      ratingCount: number
    }
  }>('/api/driver/profile')
}

export function listDriverLocations() {
  return api<{ data: Location[] }>('/api/driver/locations')
}

export function updateDriverRoutes(preferredRouteIds: string[]) {
  return api<{ data: DriverProfile }>('/api/driver/profile/routes', {
    method: 'PUT',
    body: JSON.stringify({ preferredRouteIds }),
  })
}

export function updateDriverLocation(body: {
  lat?: number
  lng?: number
  accuracy?: number
  isLocationLive?: boolean
  availability?: DriverAvailability
}) {
  return api<{ data: DriverProfile }>('/api/driver/location', {
    method: 'PUT',
    body: JSON.stringify(body),
  })
}

export function listDriverTrucks() {
  return api<{ data: Truck[] }>('/api/driver/trucks')
}

export function createDriverTruck(body: {
  plateNumber: string
  trailerPlateNumber?: string
  truckTypeId: string
}) {
  return api<{ data: Truck }>('/api/driver/trucks', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function listDriverJobRequests() {
  return api<{ data: import('../types').JobRequest[] }>('/api/driver/jobs/requests')
}

export function listDriverActiveJobs() {
  return api<{ data: import('../types').Job[] }>('/api/driver/jobs/active')
}

export function listDriverJobHistory() {
  return api<{ data: import('../types').Job[] }>('/api/driver/jobs/history')
}

export function getDriverJob(id: string) {
  return api<{
    data: {
      job: import('../types').Job
      request: import('../types').JobRequest | null
      currentLeg: import('../types').ShipmentLeg | null
      dispatchAction: import('../types').DispatchAction | null
    }
  }>(`/api/driver/jobs/${id}`)
}

export function pressDriverDispatch(
  legId: string,
  action: Exclude<import('../types').DispatchAction, 'photo-complete'>,
  body: { lat?: number; lng?: number; accuracy?: number; eventTimestamp?: string },
) {
  return api<{
    data: {
      accepted: boolean
      dispatchAction: import('../types').DispatchAction | null
      currentLeg: import('../types').ShipmentLeg | null
    }
  }>(`/api/driver/legs/${legId}/dispatch/${action}`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function respondToJobRequest(id: string, accept: boolean) {
  return api<{ data: import('../types').JobRequest }>(`/api/driver/jobs/requests/${id}/respond`, {
    method: 'POST',
    body: JSON.stringify({ accept }),
  })
}

export function startDriverJob(id: string) {
  return api<{ data: import('../types').Job }>(`/api/driver/jobs/${id}/start`, { method: 'POST' })
}

export function completeDriverJob(id: string) {
  return api<{ data: import('../types').Job }>(`/api/driver/jobs/${id}/complete`, {
    method: 'POST',
  })
}

export function startDriverLeg(id: string) {
  return api<{
    data: { job: import('../types').Job; currentLeg: import('../types').ShipmentLeg | null }
  }>(`/api/driver/legs/${id}/start`, { method: 'POST' })
}

export function uploadDriverLegPod(legId: string, file: File) {
  const form = new FormData()
  form.append('pod', file)
  return api<{ data: { currentLeg: import('../types').ShipmentLeg } }>(
    `/api/driver/legs/${legId}/pod`,
    { method: 'POST', body: form },
  )
}

export function completeDriverLeg(id: string) {
  return api<{
    data: {
      job: import('../types').Job
      currentLeg: import('../types').ShipmentLeg | null
      completedLeg?: import('../types').ShipmentLeg | null
      released?: boolean
    }
  }>(`/api/driver/legs/${id}/complete`, { method: 'POST' })
}

export function submitDriverJobRating(jobId: string, body: { score: number; comment?: string }) {
  return api<{ data: Rating }>(`/api/driver/jobs/${jobId}/ratings`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function listDriverJobRatings(jobId: string) {
  return api<{ data: Rating[] }>(`/api/driver/jobs/${jobId}/ratings`)
}
