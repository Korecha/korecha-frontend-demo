import { useEffect, useState } from 'react'
import { listFleetDispatch } from '../../api/fleet'
import { isApproved, useAuth } from '../../auth/AuthContext'
import { Alert } from '../../components/ui/Alert'
import { Card, StatCard } from '../../components/ui/Card'
import { PageHeader } from '../../components/ui/PageHeader'
import { Table, TableEmpty, TableHead, TableRow, TableWrapper, Td, Th } from '../../components/ui/Table'
import type { FleetDispatchResponse } from '../../types'

function hours(value: number | null | undefined): string {
  if (value == null) return '—'
  return `${value.toFixed(2)} h`
}

function when(value?: string | null): string {
  if (!value) return '—'
  return new Date(value).toLocaleString()
}

export function FleetDispatchPage() {
  const { memberProfile } = useAuth()
  const approved = isApproved(memberProfile)
  const [data, setData] = useState<FleetDispatchResponse | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!approved) {
      setLoading(false)
      return
    }
    listFleetDispatch()
      .then((r) => setData(r.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dispatch'))
      .finally(() => setLoading(false))
  }, [approved])

  if (!approved) {
    return <Alert variant="warning">Dispatch times are available after your fleet account is approved.</Alert>
  }

  return (
    <div>
      <PageHeader
        title="Dispatch"
        description="Where time was lost before the truck departed the pickup."
      />
      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}
      {loading && <p className="text-sm text-slate-500">Loading dispatch...</p>}
      {data && (
        <div className="space-y-6">
          <Card>
            <p className="text-sm text-slate-700">{data.coverage}</p>
            <p className="mt-2 text-sm font-semibold text-slate-900">{data.leadTimeLabel}</p>
            <p className="mt-1 text-sm text-slate-600">{data.leadTimeLimitation}</p>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Matching" value={hours(data.averages.matchingTimeHours)} />
            <StatCard label="Approach" value={hours(data.averages.approachTimeHours)} />
            <StatCard label="Origin wait" value={hours(data.averages.originTurnaroundHours)} />
            <StatCard label={data.leadTimeLabel} value={hours(data.averages.totalDispatchLeadTimeHours)} />
          </div>

          <TableWrapper>
            <Table>
              <TableHead>
                <tr>
                  <Th>Load</Th>
                  <Th>Truck</Th>
                  <Th>Driver</Th>
                  <Th>Posted</Th>
                  <Th>Assigned</Th>
                  <Th>En route</Th>
                  <Th>Arrived</Th>
                  <Th>Departed</Th>
                  <Th>Matching</Th>
                  <Th>Approach</Th>
                  <Th>Origin wait</Th>
                  <Th>Lead time</Th>
                  <Th>Completeness</Th>
                </tr>
              </TableHead>
              <tbody>
                {data.timelines.length === 0 ? (
                  <TableEmpty colSpan={13} message="No assigned loads yet" />
                ) : (
                  data.timelines.map((row) => (
                    <TableRow key={row.id}>
                      <Td>
                        {row.pickupLabel || 'Pickup'} → {row.deliveryLabel || 'Delivery'}
                      </Td>
                      <Td>{row.truckPlate || '—'}</Td>
                      <Td>{row.driverName || '—'}</Td>
                      <Td>{when(row.loadPostedAt)}</Td>
                      <Td>{when(row.truckAssignedAt)}</Td>
                      <Td>{when(row.driverEnRouteAt)}</Td>
                      <Td>{when(row.arrivedOriginAt)}</Td>
                      <Td>{when(row.departedOriginAt)}</Td>
                      <Td>{hours(row.matchingTimeHours)}</Td>
                      <Td>{hours(row.approachTimeHours)}</Td>
                      <Td>{hours(row.originTurnaroundHours)}</Td>
                      <Td>{hours(row.totalDispatchLeadTimeHours)}</Td>
                      <Td className="capitalize">{row.dataCompleteness}</Td>
                    </TableRow>
                  ))
                )}
              </tbody>
            </Table>
          </TableWrapper>

          <div>
            <h2 className="mb-3 text-lg font-bold text-slate-900">Failed arrivals</h2>
            <TableWrapper>
              <Table>
                <TableHead>
                  <tr>
                    <Th>Plate</Th>
                    <Th>Driver</Th>
                    <Th>Location</Th>
                    <Th>Distance</Th>
                    <Th>When</Th>
                    <Th>Note</Th>
                  </tr>
                </TableHead>
                <tbody>
                  {data.alerts.filter((alert) => alert.alertType === 'location_mismatch').length === 0 ? (
                    <TableEmpty colSpan={6} message="No failed arrivals" />
                  ) : (
                    data.alerts
                      .filter((alert) => alert.alertType === 'location_mismatch')
                      .map((alert) => (
                        <TableRow key={alert.id}>
                          <Td>{alert.truckPlate || '—'}</Td>
                          <Td>{alert.driverName || '—'}</Td>
                          <Td>{alert.evidence?.locationName || '—'}</Td>
                          <Td>
                            {alert.evidence?.distanceKm != null
                              ? `${alert.evidence.distanceKm.toFixed(1)} km`
                              : '—'}
                          </Td>
                          <Td>{when(alert.createdAt)}</Td>
                          <Td>This press is not the verified arrival.</Td>
                        </TableRow>
                      ))
                  )}
                </tbody>
              </Table>
            </TableWrapper>
          </div>
        </div>
      )}
    </div>
  )
}
