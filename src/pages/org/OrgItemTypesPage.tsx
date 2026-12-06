import { useEffect, useState, type FormEvent } from 'react'
import {
  createItemType,
  listItemTypes,
  updateItemType,
  upsertItemTypePricing,
} from '../../api/org'
import { Alert } from '../../components/ui/Alert'
import { Badge } from '../../components/ui/Badge'
import { Button } from '../../components/ui/Button'
import { Field, Input } from '../../components/ui/Input'
import { Modal, ModalFooter } from '../../components/ui/Modal'
import { PageHeader } from '../../components/ui/PageHeader'
import { Table, TableEmpty, TableHead, TableRow, TableWrapper, Td, Th } from '../../components/ui/Table'
import { CargoTypeName } from '../../components/items/CargoTypeIcon'
import { formatEtb } from '../../utils/format'
import type { ItemType } from '../../types'

export function OrgItemTypesPage() {
  const [types, setTypes] = useState<ItemType[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<ItemType | null>(null)
  const [form, setForm] = useState({
    name: '',
    description: '',
    unit: 'units',
    pricePerKmEtb: 0,
    flatFeeEtb: 0,
  })

  const load = () => {
    setLoading(true)
    listItemTypes()
      .then((r) => setTypes(r.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  const resetForm = () => {
    setForm({ name: '', description: '', unit: 'units', pricePerKmEtb: 0, flatFeeEtb: 0 })
    setEditing(null)
    setShowForm(false)
  }

  const openPricing = (type: ItemType) => {
    setEditing(type)
    setForm({
      name: type.name,
      description: type.description || '',
      unit: type.unit,
      pricePerKmEtb: type.pricePerKmEtb ?? 0,
      flatFeeEtb: type.flatFeeEtb ?? 0,
    })
    setShowForm(true)
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    try {
      if (editing) {
        if (editing.isPlatformDefault) {
          await upsertItemTypePricing(editing.id, {
            pricePerKmEtb: form.pricePerKmEtb,
            flatFeeEtb: form.flatFeeEtb,
          })
        } else {
          await updateItemType(editing.id, {
            name: form.name,
            description: form.description,
            unit: form.unit,
            pricePerKmEtb: form.pricePerKmEtb,
            flatFeeEtb: form.flatFeeEtb,
          })
        }
      } else {
        await createItemType(form)
      }
      resetForm()
      load()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed')
    }
  }

  return (
    <div>
      <PageHeader
        title="Item Types & Pricing"
        description="Platform defaults are shown for reference. Set your org rates per km (ETB) and flat fees per unit."
        action={
          <Button onClick={() => { resetForm(); setShowForm(true) }}>+ Add org type</Button>
        }
      />
      {error && (
        <div className="mb-4">
          <Alert>{error}</Alert>
        </div>
      )}
      <TableWrapper>
        <Table>
          <TableHead>
            <tr>
              <Th>Name</Th>
              <Th>Unit</Th>
              <Th>ETB / km</Th>
              <Th>Flat fee</Th>
              <Th>Scope</Th>
              <Th>Status</Th>
              <Th>Actions</Th>
            </tr>
          </TableHead>
          <tbody>
            {loading ? (
              <TableEmpty colSpan={7} message="Loading..." />
            ) : types.length === 0 ? (
              <TableEmpty colSpan={7} message="No item types available" />
            ) : (
              types.map((t) => (
                <TableRow key={t.id}>
                  <Td className="font-semibold">
                    <CargoTypeName name={t.name} />
                  </Td>
                  <Td>{t.unit}</Td>
                  <Td>{formatEtb(t.pricePerKmEtb ?? 0)}</Td>
                  <Td>{formatEtb(t.flatFeeEtb ?? 0)}</Td>
                  <Td>{t.isPlatformDefault ? 'Platform default' : 'Organization'}</Td>
                  <Td>
                    <Badge status={t.isActive ? 'ACTIVE' : 'SUSPENDED'} />
                  </Td>
                  <Td>
                    <Button size="sm" variant="secondary" onClick={() => openPricing(t)}>
                      {t.isPlatformDefault ? 'Set org pricing' : 'Edit'}
                    </Button>
                  </Td>
                </TableRow>
              ))
            )}
          </tbody>
        </Table>
      </TableWrapper>
      {showForm && (
        <Modal
          title={editing ? (editing.isPlatformDefault ? `Org pricing: ${editing.name}` : `Edit ${editing.name}`) : 'Add item type'}
          onClose={resetForm}
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {!editing?.isPlatformDefault && (
              <>
                <Field label="Name">
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                  />
                </Field>
                <Field label="Unit">
                  <Input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} />
                </Field>
                <Field label="Description">
                  <Input
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </Field>
              </>
            )}
            <Field label="Extra ETB per km (added to base org rate)">
              <Input
                type="number"
                min={0}
                value={form.pricePerKmEtb}
                onChange={(e) => setForm({ ...form, pricePerKmEtb: Number(e.target.value) })}
              />
            </Field>
            <Field label="Flat fee per unit (ETB)">
              <Input
                type="number"
                min={0}
                value={form.flatFeeEtb}
                onChange={(e) => setForm({ ...form, flatFeeEtb: Number(e.target.value) })}
              />
            </Field>
            <ModalFooter>
              <Button variant="secondary" onClick={resetForm}>
                Cancel
              </Button>
              <Button type="submit">Save</Button>
            </ModalFooter>
          </form>
        </Modal>
      )}
    </div>
  )
}
