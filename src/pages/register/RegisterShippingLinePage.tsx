import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ApiRequestError } from '../../api/client'
import { listPublicOrganizations } from '../../api/public'
import { registerShippingLine } from '../../api/register'
import { getHomeRoute, useAuth } from '../../auth/AuthContext'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { Field, Input, PasswordInput, Select } from '../../components/ui/Input'
import { OceanBackdrop } from '../../components/register/OceanBackdrop'
import {
  RegisterGlassPanel,
  RegisterOceanHeader,
  RegisterSignInFooter,
} from '../../components/register/RegisterOceanChrome'
import type { Organization } from '../../types'

export function RegisterShippingLinePage() {
  const navigate = useNavigate()
  const { refreshSession } = useAuth()
  const [orgs, setOrgs] = useState<Organization[]>([])
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [ceoNationalId, setCeoNationalId] = useState<File | null>(null)
  const [license, setLicense] = useState<File | null>(null)
  const [form, setForm] = useState({
    organizationId: '',
    companyName: '',
    licenseNo: '',
    fullName: '',
    email: '',
    password: '',
    phone: '',
  })

  useEffect(() => {
    listPublicOrganizations()
      .then((res) =>
        setOrgs(res.data.filter((org) => org.type === 'SHIPPING_LINE' || org.isShippingLine)),
      )
      .catch(() => {})
  }, [])

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!ceoNationalId || !license) {
      setError('CEO national ID and shipping line license are required')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([key, value]) => fd.append(key, value))
      fd.append('ceoNationalId', ceoNationalId)
      fd.append('license', license)
      const res = await registerShippingLine(fd)
      await refreshSession()
      navigate(getHomeRoute(res.user.role))
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : 'Registration failed')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <OceanBackdrop>
      <div className="min-h-screen px-6 py-10">
        <div className="mx-auto max-w-2xl">
          <RegisterOceanHeader
            title="Shipping line registration"
            description="Upload the CEO national ID and the shipping line license. A platform admin reviews the account."
          />
          <RegisterGlassPanel>
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && <Alert>{error}</Alert>}
              <Field label="Shipping line organization">
                <Select
                  value={form.organizationId}
                  onChange={(e) => setForm({ ...form, organizationId: e.target.value })}
                  required
                >
                  <option value="">Select organization</option>
                  {orgs.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Company name">
                <Input value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} required />
              </Field>
              <Field label="License number">
                <Input value={form.licenseNo} onChange={(e) => setForm({ ...form, licenseNo: e.target.value })} required />
              </Field>
              <Field label="Full name">
                <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
              </Field>
              <Field label="Email">
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </Field>
              <Field label="Phone">
                <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
              </Field>
              <Field label="Password">
                <PasswordInput value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              </Field>
              <Field label="CEO national ID">
                <Input type="file" accept="image/*,.pdf" onChange={(e) => setCeoNationalId(e.target.files?.[0] ?? null)} required />
              </Field>
              <Field label="Shipping line license">
                <Input type="file" accept="image/*,.pdf" onChange={(e) => setLicense(e.target.files?.[0] ?? null)} required />
              </Field>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit application'}
              </Button>
            </form>
            <RegisterSignInFooter />
          </RegisterGlassPanel>
        </div>
      </div>
    </OceanBackdrop>
  )
}
