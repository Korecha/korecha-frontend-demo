import { api } from './client'
import type {
  Container,
  ContainerDelivery,
  ContainerRelease,
  ContainerSize,
  ContainerStatus,
  ContainerType,
  PaginatedMeta,
  Shipment,
  ShippingLineProfile,
  ShippingLineSummary,
} from '../types'

export function getShippingLineProfile() {
  return api<{ data: ShippingLineProfile }>('/api/shipping-line/profile')
}

export function getShippingLineSummary() {
  return api<{ data: ShippingLineSummary }>('/api/shipping-line/summary')
}

export function listShippingLineContainers(params?: { page?: number; status?: string; search?: string }) {
  const q = new URLSearchParams()
  if (params?.page) q.set('page', String(params.page))
  if (params?.status) q.set('status', params.status)
  if (params?.search) q.set('search', params.search)
  const qs = q.toString()
  return api<{ data: Container[]; meta: PaginatedMeta }>(
    `/api/shipping-line/containers${qs ? `?${qs}` : ''}`,
  )
}

export function getShippingLineContainer(id: string) {
  return api<{ data: Container }>(`/api/shipping-line/containers/${id}`)
}

export function createShippingLineContainer(body: {
  containerNumber: string
  size: ContainerSize
  type: ContainerType
  status?: ContainerStatus
  locationLabel?: string
  shippingLineCode?: string
  sealNumber?: string
  lastFreeDay?: string
  notes?: string
}) {
  return api<{ data: Container }>('/api/shipping-line/containers', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function updateShippingLineContainer(
  id: string,
  body: Partial<{
    status: ContainerStatus
    sealNumber: string
    locationLabel: string
    shippingLineCode: string
    lastFreeDay: string
    notes: string
  }>,
) {
  return api<{ data: Container }>(`/api/shipping-line/containers/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
}

export function bulkUploadShippingLineContainers(file: File) {
  const form = new FormData()
  form.append('file', file)
  return api<{ data: { created: number; failed: { row: number; error: string }[] } }>(
    '/api/shipping-line/containers/bulk',
    { method: 'POST', body: form },
  )
}

export function listShippingLineShipments() {
  return api<{ data: Shipment[] }>('/api/shipping-line/shipments')
}

export function getShippingLineShipment(id: string) {
  return api<{ data: Shipment }>(`/api/shipping-line/shipments/${id}`)
}

export function listShippingLineReleases(status = 'PENDING') {
  return api<{ data: ContainerRelease[] }>(`/api/shipping-line/releases?status=${status}`)
}

export function confirmShippingLineRelease(id: string, body: { containerNumber: string; sealNumber: string }) {
  return api<{ data: ContainerRelease }>(`/api/shipping-line/releases/${id}/confirm`, {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

export function holdShippingLineRelease(id: string, reason: string) {
  return api<{ data: ContainerRelease }>(`/api/shipping-line/releases/${id}/hold`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  })
}

export function listShippingLineDeliveries(status = 'PENDING') {
  return api<{ data: ContainerDelivery[] }>(`/api/shipping-line/deliveries?status=${status}`)
}

export function confirmShippingLineDelivery(id: string) {
  return api<{ data: ContainerDelivery }>(`/api/shipping-line/deliveries/${id}/confirm`, {
    method: 'POST',
    body: JSON.stringify({}),
  })
}

export function rejectShippingLineDelivery(id: string, reason: string) {
  return api<{ data: ContainerDelivery }>(`/api/shipping-line/deliveries/${id}/reject`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  })
}
