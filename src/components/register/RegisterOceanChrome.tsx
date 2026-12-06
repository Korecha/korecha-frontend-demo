import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

export function RegisterOceanHeader({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <header className="register-ocean-header">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
      {description && <p className="mt-2 max-w-xl text-sm leading-relaxed">{description}</p>}
    </header>
  )
}

export function RegisterGlassPanel({
  children,
  className = '',
}: {
  children: ReactNode
  className?: string
}) {
  return <div className={`register-glass ${className}`.trim()}>{children}</div>
}

export function RegisterSignInFooter({ hint }: { hint?: string }) {
  return (
    <div className="register-ocean-sign-in">
      {hint ? <p className="mb-2 text-sm font-medium text-slate-700">{hint}</p> : null}
      <Link to="/login" className="register-ocean-sign-in-link">
        Sign in
      </Link>
    </div>
  )
}