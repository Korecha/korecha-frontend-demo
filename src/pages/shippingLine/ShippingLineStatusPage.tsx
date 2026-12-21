import { useAuth } from '../../auth/AuthContext'
import { ApplicationStatusPage } from '../ApplicationStatusPage'
import type { ShippingLineProfile } from '../../types'

export function ShippingLineStatusPage() {
  const { memberProfile } = useAuth()
  const profile =
    memberProfile?.type === 'shippingLine' ? (memberProfile.profile as ShippingLineProfile) : null

  return (
    <ApplicationStatusPage
      title="Shipping line application"
      description="A platform admin reviews the CEO national ID and the shipping line license."
      pendingMessage="Your documents are with the platform admin."
      approvedMessage="This shipping line account can manage containers and verification."
      details={[
        { label: 'Company', value: profile?.companyName || '—' },
        { label: 'License number', value: profile?.licenseNo || '—' },
      ]}
    />
  )
}
