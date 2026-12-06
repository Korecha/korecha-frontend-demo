import type { ReactNode } from 'react'

function Frame({ children }: { children: ReactNode }) {
  return (
    <span
      aria-hidden
      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-korecha-primary"
    >
      <svg
        className="h-5 w-5"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </span>
  )
}

function iconFor(name: string): ReactNode {
  switch (name.trim().toLowerCase()) {
    case 'container':
      return (
        <>
          <rect x="3" y="6" width="18" height="13" rx="1.5" />
          <path d="M3 10.5h18M8 6v13M13 6v13M18 6v13" />
        </>
      )
    case 'break bulk':
      return (
        <>
          <rect x="3" y="13" width="8" height="7" rx="1" />
          <rect x="13" y="13" width="8" height="7" rx="1" />
          <rect x="8" y="4" width="8" height="7" rx="1" />
        </>
      )
    case 'bulk':
      return (
        <>
          <path d="M3 19h18" />
          <path d="M4 19c2-7 5-10 8-10s6 3 8 10" />
        </>
      )
    case 'fertilizer':
      return (
        <>
          <path d="M8 10h8l-1.2 9.2a1 1 0 01-1 .8h-3.6a1 1 0 01-1-.8L8 10z" />
          <path d="M9.2 10c.4-2.4 5.2-2.4 5.6 0" />
        </>
      )
    case 'project cargo':
      return (
        <>
          <rect x="2" y="11" width="14" height="6" rx="1" />
          <path d="M16 9h3.5L22 14h-6V9z" />
          <path d="M6 17v2M12 17v2" />
        </>
      )
    case 'reefer':
      return (
        <>
          <rect x="3" y="5" width="18" height="14" rx="1.5" />
          <path d="M12 8.5v8M9.2 10.2l5.6 4.6M14.8 10.2l-5.6 4.6" />
        </>
      )
    case 'roro':
      return (
        <>
          <path d="M4 16h16" />
          <path d="M6 16l2.2-5h7.2L18 16" />
          <circle cx="8.5" cy="16" r="1.5" fill="currentColor" stroke="none" />
          <circle cx="15.5" cy="16" r="1.5" fill="currentColor" stroke="none" />
        </>
      )
    case 'steel':
      return <path d="M6 6h12M7 6v3h10V6M6 18h12M7 15v3h10v-3M10 9h4v6h-4z" />
    case 'wheat':
      return (
        <>
          <path d="M12 21V8" />
          <path d="M12 16c-2.6 0-4.2-1.8-4.2-4 2.4.3 4.2 1.8 4.2 4z" />
          <path d="M12 16c2.6 0 4.2-1.8 4.2-4-2.4.3-4.2 1.8-4.2 4z" />
          <path d="M12 12.5c-2 0-3.2-1.4-3.2-3 1.8.2 3.2 1.3 3.2 3z" />
          <path d="M12 12.5c2 0 3.2-1.4 3.2-3-1.8.2-3.2 1.3-3.2 3z" />
        </>
      )
    default:
      return (
        <>
          <rect x="5" y="8" width="14" height="11" rx="1.5" />
          <path d="M5 12h14" />
        </>
      )
  }
}

export function CargoTypeIcon({ name }: { name: string }) {
  return <Frame>{iconFor(name)}</Frame>
}

export function CargoTypeName({ name }: { name: string }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <CargoTypeIcon name={name} />
      {name}
    </span>
  )
}
