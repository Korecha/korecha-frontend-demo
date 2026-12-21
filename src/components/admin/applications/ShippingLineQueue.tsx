import { useEffect, useState } from 'react'
import { listShippingLineApplications, reviewShippingLineApplication } from '../../../api/admin'
import { Alert } from '../../ui/Alert'
import { Button } from '../../ui/Button'
import { Field, Textarea } from '../../ui/Input'
import { Modal, ModalFooter } from '../../ui/Modal'
import { Table, TableEmpty, TableHead, TableRow, TableWrapper, Td, Th } from '../../ui/Table'
import { fileUrl } from '../../../utils/fileUrl'
import type { ApprovalStatus, ShippingLineApplication } from '../../../types'

export function ShippingLineQueue({ status }: { status: ApprovalStatus | 'ALL' }) {
  const [rows, setRows] = useState<ShippingLineApplication[]>([])
  const [error, setError] = useState('')
  const [rejecting, setRejecting] = useState<ShippingLineApplication | null>(null)
  const [reason, setReason] = useState('')

  const load = () => {
    listShippingLineApplications(status)
      .then((res) => setRows(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load applications'))
  }

  useEffect(() => {
    load()
  }, [status])

  return (
    <div>
      {error && <Alert>{error}</Alert>}
      <TableWrapper>
        <Table>
          <TableHead>
            <tr>
              <Th>Company</Th>
              <Th>License</Th>
              <Th>Documents</Th>
              <Th>Status</Th>
              <Th>Review</Th>
            </tr>
          </TableHead>
          <tbody>
            {rows.length === 0 ? (
              <TableEmpty colSpan={5} message="No shipping line applications." />
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  <Td>
                    <p className="font-semibold">{row.companyName}</p>
                    <p className="text-xs text-slate-500">{row.user?.email}</p>
                  </Td>
                  <Td>{row.licenseNo}</Td>
                  <Td>
                    <div className="flex flex-col gap-1">
                      {row.documents.map((doc) => (
                        <a key={doc.key} href={fileUrl(doc.url)} target="_blank" rel="noreferrer" className="text-sm text-korecha-primary">
                          {doc.label}
                        </a>
                      ))}
                    </div>
                  </Td>
                  <Td>{row.status}</Td>
                  <Td>
                    {row.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() =>
                            reviewShippingLineApplication(row.id, { status: 'APPROVED' })
                              .then(load)
                              .catch((err) => setError(err instanceof Error ? err.message : 'Approve failed'))
                          }
                        >
                          Approve
                        </Button>
                        <Button size="sm" variant="secondary" onClick={() => setRejecting(row)}>
                          Reject
                        </Button>
                      </div>
                    )}
                  </Td>
                </TableRow>
              ))
            )}
          </tbody>
        </Table>
      </TableWrapper>
      {rejecting && (
        <Modal title="Reject shipping line" onClose={() => setRejecting(null)}>
          <Field label="Reason">
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
          <ModalFooter>
            <Button variant="secondary" onClick={() => setRejecting(null)}>Cancel</Button>
            <Button
              onClick={() =>
                reviewShippingLineApplication(rejecting.id, { status: 'REJECTED', rejectionReason: reason })
                  .then(() => {
                    setRejecting(null)
                    setReason('')
                    load()
                  })
                  .catch((err) => setError(err instanceof Error ? err.message : 'Reject failed'))
              }
            >
              Reject
            </Button>
          </ModalFooter>
        </Modal>
      )}
    </div>
  )
}
