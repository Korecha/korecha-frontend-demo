import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { getHomeRoute, useAuth } from '../../auth/AuthContext'
import { OceanBackdrop } from '../../components/register/OceanBackdrop'
import { RegisterGlassPanel } from '../../components/register/RegisterOceanChrome'

type Intent = 'need-cargo' | 'move-cargo' | null
type CustomerKind = 'trader' | 'organization' | null

const choiceClass =
  'rounded-xl border border-korecha-border px-4 py-3 text-left text-sm font-semibold text-slate-800 hover:bg-slate-50'

export function RegisterGuidePage() {
  const { user, loading } = useAuth()
  const [intent, setIntent] = useState<Intent>(null)
  const [customerKind, setCustomerKind] = useState<CustomerKind>(null)

  if (!loading && user) {
    return <Navigate to={getHomeRoute(user.role)} replace />
  }

  return (
    <OceanBackdrop>
    <div className="flex min-h-screen items-center justify-center px-6 py-12">
      <RegisterGlassPanel className="mt-0 w-full max-w-lg">
        <p className="text-xs font-semibold uppercase tracking-widest text-korecha-primary">
          Create an account
        </p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">How will you use Korecha?</h1>
        <p className="mt-1.5 text-sm text-korecha-muted">
          Two questions, then the form for that account. You will not pick a service tier here.
        </p>

        <div className="mt-6 grid gap-2">
          <button type="button" className={choiceClass} onClick={() => { setIntent('need-cargo'); setCustomerKind(null) }}>
            I need cargo moved
          </button>
          <button type="button" className={choiceClass} onClick={() => { setIntent('move-cargo'); setCustomerKind(null) }}>
            I move cargo
          </button>
        </div>

        {intent === 'need-cargo' && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold text-slate-900">Who is registering?</h2>
            <div className="mt-3 grid gap-2">
              <button type="button" className={choiceClass} onClick={() => setCustomerKind('trader')}>
                A trader — an individual or a smaller firm
              </button>
              <button type="button" className={choiceClass} onClick={() => setCustomerKind('organization')}>
                An organization — a company shipping as the company
              </button>
            </div>
          </div>
        )}

        {intent === 'need-cargo' && customerKind === 'trader' && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold text-slate-900">Import or export?</h2>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link to="/register/importer" className={choiceClass}>
                Importer
              </Link>
              <Link to="/register/exporter" className={choiceClass}>
                Exporter
              </Link>
            </div>
          </div>
        )}

        {intent === 'need-cargo' && customerKind === 'organization' && (
          <div className="mt-6">
            <Link to="/register/corporate" className={choiceClass}>
              Continue as a corporate customer
            </Link>
          </div>
        )}

        {intent === 'move-cargo' && (
          <div className="mt-6">
            <h2 className="text-sm font-semibold text-slate-900">What do you do?</h2>
            <div className="mt-3 grid gap-2">
              <Link to="/register/driver" className={choiceClass}>
                I drive
              </Link>
              <Link to="/register/fleet" className={choiceClass}>
                I manage a fleet
              </Link>
              <Link to="/register/truck-owner" className={choiceClass}>
                I own trucks
              </Link>
              <Link to="/register/shipping-line" className={choiceClass}>
                I run a shipping line
              </Link>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              A fleet manager chooses a provider type once. An admin cross-checks an MTO license
              number with the Ethiopian Maritime Authority before approval.
            </p>
          </div>
        )}

        <div className="register-ocean-sign-in mt-8">
          <Link to="/login" className="register-ocean-sign-in-link">
            Back to sign in
          </Link>
        </div>
      </RegisterGlassPanel>
    </div>
    </OceanBackdrop>
  )
}
