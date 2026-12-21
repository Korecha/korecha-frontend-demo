import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getShippingLineContainer, updateShippingLineContainer } from '../../api/shippingLine'
import { PodPhotos } from '../../components/jobs/PodPhotos'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, Input, Select } from '../../components/ui/Input'
import { PageHeader } from '../../components/ui/PageHeader'
import { SIZE_LABELS } from '../../utils/format'
import type { Container, ContainerStatus } from '../../types'

const STATUSES: ContainerStatus[] = ['AVAILABLE', 'IN_TRANSIT', 'EMPTY', 'LOADED', 'DISCHARGED', 'AT_PORT', 'MAINTENANCE']

export function ShippingLineContainerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [container, setContainer] = useState<Container | null>(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState<ContainerStatus>('AT_PORT')
  const [sealNumber, setSealNumber] = useState('')

  useEffect(() => {
    if (!id) return
    getShippingLineContainer(id)
      .then((res) => {
        setContainer(res.data)
        setStatus(res.data.status)
        setSealNumber(res.data.sealNumber || '')
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load container'))
  }, [id])

  if (error) return <Alert>{error}</Alert>
  if (!container) return <p className="text-sm text-slate-500">Loading container...</p>

  return (
    <div className="space-y-4">
      <PageHeader title={container.containerNumber} description="Container detail for this shipping line." />
      <Card>
        <dl className="grid gap-3 sm:grid-cols-2">
          <div>
            <dt className="text-sm text-slate-500">Size</dt>
            <dd>{SIZE_LABELS[container.size] || container.size}</dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Status</dt>
            <dd><Badge status={container.status} /></dd>
          </div>
          <div>
            <dt className="text-sm text-slate-500">Location</dt>
            <dd>{container.location?.label || '—'}</dd>
          </div>
        </dl>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Field label="Status">
            <Select value={status} onChange={(e) => setStatus(e.target.value as ContainerStatus)}>
              {STATUSES.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </Select>
          </Field>
          <Field label="Seal number">
            <Input value={sealNumber} onChange={(e) => setSealNumber(e.target.value)} />
          </Field>
        </div>
        <Button
          className="mt-3"
          onClick={() =>
            updateShippingLineContainer(container.id, { status, sealNumber })
              .then((res) => setContainer({ ...container, ...res.data }))
              .catch((err) => setError(err instanceof Error ? err.message : 'Update failed'))
          }
        >
          Save
        </Button>
      </Card>
      {container.linkedShipment && (
        <Card>
          <p className="text-sm text-slate-600">
            Linked shipment{' '}
            <Link to={`/shipping-line/shipments/${container.linkedShipment.id}`} className="font-semibold text-korecha-primary">
              {container.linkedShipment.id}
            </Link>
          </p>
          <div className="mt-3">
            <PodPhotos legs={container.linkedShipment.legs} />
          </div>
        </Card>
      )}
    </div>
  )
}
