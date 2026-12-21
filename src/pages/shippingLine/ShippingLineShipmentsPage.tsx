import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listShippingLineShipments } from '../../api/shippingLine'
import { isApproved, useAuth } from '../../auth/AuthContext'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { PageHeader } from '../../components/ui/PageHeader'
import { Table, TableEmpty, TableHead, TableRow, TableWrapper, Td, Th } from '../../components/ui/Table'
import type { Shipment } from '../../types'

export function ShippingLineShipmentsPage() {
  const { memberProfile } = useAuth()
  const approved = isApproved(memberProfile)
  const [rows, setRows] = useState<Shipment[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    if (!approved) return
    listShippingLineShipments()
      .then((res) => setRows(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load shipments'))
  }, [approved])

  return (
    <div>
      <PageHeader title="Shipments" description="Shipments carrying this line's containers." />
      {error && <Alert>{error}</Alert>}
      <TableWrapper>
        <Table>
          <TableHead>
            <tr>
              <Th>Container</Th>
              <Th>Status</Th>
              <Th>Release</Th>
              <Th>Delivery</Th>
            </tr>
          </TableHead>
          <tbody>
            {rows.length === 0 ? (
              <TableEmpty colSpan={4} message="No linked shipments." />
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  <Td>
                    <Link to={`/shipping-line/shipments/${row.id}`} className="font-mono font-semibold text-korecha-primary">
                      {row.container?.containerNumber || row.id}
                    </Link>
                  </Td>
                  <Td><Badge status={row.status} /></Td>
                  <Td>{row.verification?.release?.status || '—'}</Td>
                  <Td>{row.verification?.delivery?.status || '—'}</Td>
                </TableRow>
              ))
            )}
          </tbody>
        </Table>
      </TableWrapper>
    </div>
  )
}
