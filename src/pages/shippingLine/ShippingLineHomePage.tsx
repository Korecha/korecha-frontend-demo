import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getShippingLineSummary } from '../../api/shippingLine'
import { isApproved, useAuth } from '../../auth/AuthContext'
import { Alert } from '../../components/ui/Alert'
import { Card, StatCard } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import type { ShippingLineSummary } from '../../types'

export function ShippingLineHomePage() {
  const { memberProfile } = useAuth()
  const approved = isApproved(memberProfile)
  const [summary, setSummary] = useState<ShippingLineSummary | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!approved) return
    getShippingLineSummary()
      .then((res) => setSummary(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load summary'))
  }, [approved])

  return (
    <div>
      <PageHeader
        title="Shipping line overview"
        description="Containers, releases, and deliveries for this organization."
      />
      {!approved && (
        <Alert variant="warning">
          Operations stay closed until a platform admin approves the account documents.{' '}
          <Link to="/shipping-line/status" className="font-semibold underline">
            View application
          </Link>
        </Alert>
      )}
      {error && <Alert>{error}</Alert>}
      {approved && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="At port" value={summary?.atPort ?? '—'} />
          <StatCard label="Releases waiting" value={summary?.releasesWaiting ?? '—'} />
          <StatCard label="Deliveries waiting" value={summary?.deliveriesWaiting ?? '—'} />
          <StatCard label="Demurrage risk" value={summary?.demurrageRisk ?? '—'} />
        </div>
      )}
      {approved && (
        <Card className="mt-6">
          <p className="text-sm text-slate-600">
            Confirm a container number and seal before the driver leaves the pickup. After the
            delivery photo is uploaded, confirm or reject the arrival.
          </p>
          <Link to="/shipping-line/verification" className="mt-3 inline-block text-sm font-semibold text-korecha-primary">
            Open verification
          </Link>
        </Card>
      )}
    </div>
  )
}
