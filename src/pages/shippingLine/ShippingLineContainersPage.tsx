import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  createShippingLineContainer,
  listShippingLineContainers,
} from '../../api/shippingLine'
import { isApproved, useAuth } from '../../auth/AuthContext'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Field, Input, Select } from '../../components/ui/Input'
import { LinkButton } from '../../components/ui/LinkButton'
import { Modal, ModalFooter } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { Table, TableEmpty, TableHead, TableRow, TableWrapper, Td, Th } from '../../components/ui/Table'
import { SIZE_LABELS } from '../../utils/format'
import type { Container, ContainerSize, ContainerStatus, ContainerType } from '../../types'

const SIZES: ContainerSize[] = ['TWENTY_FT', 'FORTY_FT', 'FORTY_FT_HC']
const TYPES: ContainerType[] = ['DRY', 'REEFER', 'OPEN_TOP', 'FLAT_RACK', 'TANK']
const STATUSES: ContainerStatus[] = ['AVAILABLE', 'IN_TRANSIT', 'EMPTY', 'LOADED', 'DISCHARGED', 'AT_PORT', 'MAINTENANCE']

export function ShippingLineContainersPage() {
  const { memberProfile } = useAuth()
  const approved = isApproved(memberProfile)
  const [rows, setRows] = useState<Container[]>([])
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    containerNumber: '',
    size: 'FORTY_FT' as ContainerSize,
    type: 'DRY' as ContainerType,
    status: 'AT_PORT' as ContainerStatus,
    sealNumber: '',
    locationLabel: 'Port of Djibouti',
    shippingLineCode: '',
  })

  const load = () => {
    if (!approved) return
    listShippingLineContainers()
      .then((res) => setRows(res.data))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load containers'))
  }

  useEffect(() => {
    load()
  }, [approved])

  const onCreate = async (e: FormEvent) => {
    e.preventDefault()
    try {
      await createShippingLineContainer(form)
      setOpen(false)
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create container')
    }
  }

  return (
    <div>
      <PageHeader
        title="Containers"
        description="Containers owned by this shipping line."
        action={
          approved ? (
            <div className="flex gap-2">
              <LinkButton to="/shipping-line/containers/upload" variant="secondary">
                Bulk upload
              </LinkButton>
              <Button onClick={() => setOpen(true)}>Add container</Button>
            </div>
          ) : undefined
        }
      />
      {!approved && (
        <Alert variant="warning">Container changes stay closed until a platform admin approves this account.</Alert>
      )}
      {error && <Alert>{error}</Alert>}
      <TableWrapper>
        <Table>
          <TableHead>
            <tr>
              <Th>Number</Th>
              <Th>Size</Th>
              <Th>Status</Th>
              <Th>Seal</Th>
            </tr>
          </TableHead>
          <tbody>
            {rows.length === 0 ? (
              <TableEmpty colSpan={4} message="No containers yet." />
            ) : (
              rows.map((row) => (
                <TableRow key={row.id}>
                  <Td>
                    <Link to={`/shipping-line/containers/${row.id}`} className="font-mono font-semibold text-korecha-primary">
                      {row.containerNumber}
                    </Link>
                  </Td>
                  <Td>{SIZE_LABELS[row.size] || row.size}</Td>
                  <Td>
                    <Badge status={row.status} />
                  </Td>
                  <Td>{row.sealNumber || '—'}</Td>
                </TableRow>
              ))
            )}
          </tbody>
        </Table>
      </TableWrapper>

      {open && (
      <Modal title="Add container" onClose={() => setOpen(false)}>
        <form onSubmit={onCreate} className="space-y-3">
          <Field label="Container number">
            <Input value={form.containerNumber} onChange={(e) => setForm({ ...form, containerNumber: e.target.value })} required />
          </Field>
          <Field label="Size">
            <Select value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value as ContainerSize })}>
              {SIZES.map((size) => (
                <option key={size} value={size}>{size}</option>
              ))}
            </Select>
          </Field>
          <Field label="Type">
            <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ContainerType })}>
              {TYPES.map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </Select>
          </Field>
          <Field label="Status">
            <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as ContainerStatus })}>
              {STATUSES.map((status) => (
                <option key={status} value={status}>{status}</option>
              ))}
            </Select>
          </Field>
          <Field label="Seal number">
            <Input value={form.sealNumber} onChange={(e) => setForm({ ...form, sealNumber: e.target.value })} />
          </Field>
          <Field label="Location">
            <Input value={form.locationLabel} onChange={(e) => setForm({ ...form, locationLabel: e.target.value })} />
          </Field>
          <ModalFooter>
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit">Save</Button>
          </ModalFooter>
        </form>
      </Modal>
      )}
    </div>
  )
}
