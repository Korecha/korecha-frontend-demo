import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { getFleetProfile, useAuth } from '../../auth/AuthContext'
import { ApprovalBanner } from '../ui/ApprovalBanner'
import {
  SidebarFrame,
  SidebarMenuButton,
  sidebarContentClass,
  sidebarHeaderClass,
  sidebarMainClass,
  useCollapsibleSidebar,
} from './CollapsibleSidebar'
import type { ShippingLineProfile } from '../../types'

const baseNav = [
  { to: '/shipping-line', label: 'Overview', end: true },
  { to: '/shipping-line/status', label: 'Application', end: false },
  { to: '/shipping-line/verification', label: 'Verification', end: false },
  { to: '/shipping-line/containers', label: 'Containers', end: false },
  { to: '/shipping-line/shipments', label: 'Shipments', end: false },
]

const fleetNav = [
  { to: '/shipping-line/fleet', label: 'Fleet overview', end: true },
  { to: '/shipping-line/fleet/match-offers', label: 'Match offers', end: false },
  { to: '/shipping-line/fleet/shipments', label: 'Fleet shipments', end: false },
  { to: '/shipping-line/fleet/dispatch', label: 'Dispatch', end: false },
  { to: '/shipping-line/fleet/availability', label: 'Availability', end: false },
  { to: '/shipping-line/fleet/drivers', label: 'Drivers', end: false },
  { to: '/shipping-line/fleet/trucks', label: 'Trucks', end: false },
]

export function ShippingLineLayout() {
  const { user, organization, logout, memberProfile } = useAuth()
  const navigate = useNavigate()
  const sidebar = useCollapsibleSidebar()
  const profile =
    memberProfile?.type === 'shippingLine' ? (memberProfile.profile as ShippingLineProfile) : null
  const showFleet = Boolean(profile?.isFleetManager && getFleetProfile(memberProfile))
  const navItems = showFleet ? [...baseNav, ...fleetNav] : baseNav

  return (
    <div className="flex min-h-screen bg-korecha-bg">
      <SidebarFrame
        open={sidebar.open}
        onClose={sidebar.close}
        className="border-r border-korecha-border bg-white shadow-sm"
      >
        <div className="border-b border-korecha-border px-6 py-6">
          <h1 className="truncate text-base font-bold text-slate-900">
            {profile?.companyName || 'Shipping Line'}
          </h1>
          <p className="mt-1 truncate text-xs text-korecha-muted">{organization?.name}</p>
        </div>
        <div className="relative min-h-0 flex-1">
          <nav className="h-full space-y-1 overflow-y-auto px-3 py-5" onClick={sidebar.close}>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `block rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                    isActive ? 'bg-blue-50 text-korecha-primary' : 'text-slate-600 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="border-t border-korecha-border p-4">
          <p className="truncate text-sm font-semibold text-slate-900">{user?.fullName}</p>
        </div>
      </SidebarFrame>
      <main className={sidebarMainClass}>
        <div className={`${sidebarHeaderClass} justify-between`}>
          <SidebarMenuButton onClick={sidebar.toggle} />
          <button
            type="button"
            onClick={() => {
              logout()
              navigate('/login')
            }}
            className="ml-auto rounded-lg px-3 py-1.5 text-sm font-medium text-korecha-primary hover:bg-blue-50"
          >
            Sign out
          </button>
        </div>
        <div className={sidebarContentClass}>
          <ApprovalBanner />
          <Outlet />
        </div>
      </main>
    </div>
  )
}
