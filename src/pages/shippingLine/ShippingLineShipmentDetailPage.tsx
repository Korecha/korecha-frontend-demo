import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { getShippingLineShipment } from '../../api/shippingLine'
import { PodPhotos } from '../../components/jobs/PodPhotos'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { refName } from '../../utils/format'
import type { Shipment, ShipmentLeg } from '../../types'

function driverName(value: ShipmentLeg['driverId']) {
  if (value && typeof value === 'object' && value.fullName) return value.fullName
  return '—'
}

function truckName(value: ShipmentLeg['truckId']) {
  if (value && typeof value === 'object' && value.plateNumber) return value.plateNumber
  return '—'
}

export function ShippingLineShipmentDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [shipment, setShipment] = useState<Shipment | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!id) return
    getShippingLineShipment(id)
      .then((res) => setShipment(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load shipment'))
  }, [id])

  if (error) return <Alert>{error}</Alert>
  if (!shipment) return <p className="text-sm text-slate-500">Loading shipment...</p>

  return (
    <div className="space-y-4">
      <PageHeader
        title={shipment.container?.containerNumber || 'Shipment'}
        description="Driver, truck, legs, and delivery photos."
      />
      <Card>
        <div className="flex flex-wrap gap-2">
          <Badge status={shipment.status} />
          {shipment.verification?.release && <Badge status={shipment.verification.release.status} />}
          {shipment.verification?.delivery && <Badge status={shipment.verification.delivery.status} />}
        </div>
        {shipment.verification?.release?.holdReason && (
          <p className="mt-2 text-sm text-slate-600">Hold: {shipment.verification.release.holdReason}</p>
        )}
        {shipment.verification?.delivery?.rejectionReason && (
          <p className="mt-2 text-sm text-slate-600">
            Delivery rejected: {shipment.verification.delivery.rejectionReason}
          </p>
        )}
      </Card>
      <Card>
        <h2 className="font-bold text-slate-900">Legs</h2>
        <ul className="mt-3 space-y-2">
          {shipment.legs.map((leg) => (
            <li key={leg.id} className="text-sm text-slate-700">
              Leg {leg.sequenceNo}: {refName(leg.fromLocationId as never)} to {refName(leg.toLocationId as never)}
              {' · '}
              {driverName(leg.driverId)} · {truckName(leg.truckId)}
            </li>
          ))}
        </ul>
      </Card>
      <PodPhotos legs={shipment.legs} />
    </div>
  )
}
