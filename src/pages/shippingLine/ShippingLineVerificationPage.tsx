import { useEffect, useState } from 'react'
import {
  confirmShippingLineDelivery,
  confirmShippingLineRelease,
  holdShippingLineRelease,
  listShippingLineDeliveries,
  listShippingLineReleases,
  rejectShippingLineDelivery,
} from '../../api/shippingLine'
import { isApproved, useAuth } from '../../auth/AuthContext'
import { PodPhotos } from '../../components/jobs/PodPhotos'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, Input } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { PillTabs } from '../../components/ui/Tabs'
import type { ContainerDelivery, ContainerRelease } from '../../types'

type Queue = 'releases' | 'deliveries'

export function ShippingLineVerificationPage() {
  const { memberProfile } = useAuth()
  const approved = isApproved(memberProfile)
  const [queue, setQueue] = useState<Queue>('releases')
  const [releases, setReleases] = useState<ContainerRelease[]>([])
  const [deliveries, setDeliveries] = useState<ContainerDelivery[]>([])
  const [error, setError] = useState('')
  const [containerNumber, setContainerNumber] = useState<Record<string, string>>({})
  const [sealNumber, setSealNumber] = useState<Record<string, string>>({})
  const [reason, setReason] = useState<Record<string, string>>({})

  const load = () => {
    if (!approved) return
    Promise.all([listShippingLineReleases('PENDING'), listShippingLineDeliveries('PENDING')])
      .then(([releaseRes, deliveryRes]) => {
        setReleases(releaseRes.data)
        setDeliveries(deliveryRes.data)
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load verification queues'))
  }

  useEffect(() => {
    if (!approved) return
    let active = true
    Promise.all([listShippingLineReleases('PENDING'), listShippingLineDeliveries('PENDING')])
      .then(([releaseRes, deliveryRes]) => {
        if (!active) return
        setReleases(releaseRes.data)
        setDeliveries(deliveryRes.data)
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load verification queues')
      })
    return () => {
      active = false
    }
  }, [approved])

  return (
    <div>
      <PageHeader
        title="Verification"
        description="Confirm container release before pickup, then confirm delivery from the driver photo."
      />
      {!approved && <Alert variant="warning">Verification opens after the account is approved.</Alert>}
      {error && <Alert>{error}</Alert>}
      <PillTabs
        items={[
          { key: 'releases', label: 'Container release' },
          { key: 'deliveries', label: 'Delivery confirmation' },
        ]}
        active={queue}
        onChange={setQueue}
      />

      {queue === 'releases' && (
        <div className="mt-4 space-y-4">
          {releases.length === 0 && <Card>No releases waiting.</Card>}
          {releases.map((release) => (
            <Card key={release.id}>
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono font-semibold">{release.container?.containerNumber || 'Container'}</p>
                <Badge status={release.status} />
              </div>
              {release.holdReason && <p className="mt-2 text-sm text-slate-600">Hold: {release.holdReason}</p>}
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="Container number">
                  <Input
                    value={containerNumber[release.id] ?? release.container?.containerNumber ?? ''}
                    onChange={(e) => setContainerNumber({ ...containerNumber, [release.id]: e.target.value })}
                  />
                </Field>
                <Field label="Seal number">
                  <Input
                    value={sealNumber[release.id] ?? release.container?.sealNumber ?? ''}
                    onChange={(e) => setSealNumber({ ...sealNumber, [release.id]: e.target.value })}
                  />
                </Field>
              </div>
              <Field label="Hold reason">
                <Input
                  value={reason[release.id] ?? ''}
                  onChange={(e) => setReason({ ...reason, [release.id]: e.target.value })}
                />
              </Field>
              <div className="mt-3 flex gap-2">
                <Button
                  onClick={() =>
                    confirmShippingLineRelease(release.id, {
                      containerNumber: containerNumber[release.id] ?? release.container?.containerNumber ?? '',
                      sealNumber: sealNumber[release.id] ?? release.container?.sealNumber ?? '',
                    })
                      .then(load)
                      .catch((err) => setError(err instanceof Error ? err.message : 'Release failed'))
                  }
                >
                  Confirm release
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    holdShippingLineRelease(release.id, reason[release.id] || '')
                      .then(load)
                      .catch((err) => setError(err instanceof Error ? err.message : 'Hold failed'))
                  }
                >
                  Hold
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {queue === 'deliveries' && (
        <div className="mt-4 space-y-4">
          {deliveries.length === 0 && <Card>No deliveries waiting.</Card>}
          {deliveries.map((delivery) => (
            <Card key={delivery.id}>
              <div className="flex items-center justify-between gap-3">
                <p className="font-mono font-semibold">{delivery.container?.containerNumber || 'Container'}</p>
                <Badge status={delivery.status} />
              </div>
              <div className="mt-3">
                <PodPhotos legs={delivery.shipment?.legs} />
              </div>
              <Field label="Rejection reason">
                <Input
                  value={reason[delivery.id] ?? ''}
                  onChange={(e) => setReason({ ...reason, [delivery.id]: e.target.value })}
                />
              </Field>
              <div className="mt-3 flex gap-2">
                <Button
                  onClick={() =>
                    confirmShippingLineDelivery(delivery.id)
                      .then(load)
                      .catch((err) => setError(err instanceof Error ? err.message : 'Confirm failed'))
                  }
                >
                  Confirm arrival
                </Button>
                <Button
                  variant="secondary"
                  onClick={() =>
                    rejectShippingLineDelivery(delivery.id, reason[delivery.id] || '')
                      .then(load)
                      .catch((err) => setError(err instanceof Error ? err.message : 'Reject failed'))
                  }
                >
                  Reject
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
