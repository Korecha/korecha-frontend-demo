import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/AuthContext'
import { ApprovalBanner } from '../ui/ApprovalBanner'
import type { TruckOwnerProfile } from '../../types'
import {
  SidebarFrame,
  SidebarMenuButton,
  sidebarContentClass,
  sidebarHeaderClass,
  sidebarMainClass,
  useCollapsibleSidebar,
} from './CollapsibleSidebar'

const navItems = [
  { to: '/truck-owner', label: 'Overview', end: true },
  { to: '/truck-owner/trucks', label: 'Trucks', end: false },
  { to: '/truck-owner/drivers', label: 'Drivers', end: false },
  { to: '/truck-owner/earnings', label: 'Earnings', end: false },
  { to: '/truck-owner/availability', label: 'Availability', end: false },
]

export function TruckOwnerLayout() {
  const { user, organization, logout, memberProfile } = useAuth()
  const navigate = useNavigate()
  const sidebar = useCollapsibleSidebar()
  const displayName =
    memberProfile?.type === 'truckOwner'
      ? (memberProfile.profile as TruckOwnerProfile).displayName
      : null

  return (
    <div className="flex min-h-screen bg-korecha-bg">
      <SidebarFrame
        open={sidebar.open}
        onClose={sidebar.close}
        className="border-r border-korecha-border bg-white shadow-sm"
      >
        <div className="border-b border-korecha-border px-6 py-6">
          <h1 className="truncate text-base font-bold text-slate-900">
            {displayName || user?.fullName || 'Truck Owner'}
          </h1>
          <p className="mt-1 truncate text-xs text-korecha-muted">
            {organization?.name || 'Independent'}
          </p>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" onClick={sidebar.close}>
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
            aria-label="Sign out"
            className="ml-auto flex shrink-0 items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-korecha-primary transition hover:bg-blue-50 sm:px-3"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.75}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span className="hidden sm:inline">Sign out</span>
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
