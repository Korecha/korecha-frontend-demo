import { useEffect, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'

export function useCollapsibleSidebar() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    const syncScroll = () => {
      document.body.style.overflow = open && !desktop.matches ? 'hidden' : ''
    }
    const onBreakpoint = () => {
      if (desktop.matches) setOpen(false)
      syncScroll()
    }

    syncScroll()
    if (open && !desktop.matches) document.addEventListener('keydown', onKey)
    desktop.addEventListener('change', onBreakpoint)
    window.addEventListener('resize', onBreakpoint)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
      desktop.removeEventListener('change', onBreakpoint)
      window.removeEventListener('resize', onBreakpoint)
    }
  }, [open])

  return {
    open,
    toggle: () => setOpen((value) => !value),
    close: () => setOpen(false),
  }
}

export function SidebarMenuButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Open menu"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
    >
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 7h16M4 12h16M4 17h16" />
      </svg>
    </button>
  )
}

export function SidebarFrame({
  open,
  onClose,
  className = '',
  children,
}: {
  open: boolean
  onClose: () => void
  className?: string
  children: ReactNode
}) {
  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 max-w-[85vw] flex-col transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        } ${className}`}
      >
        {children}
      </aside>
    </>
  )
}

export const sidebarMainClass = 'min-w-0 flex-1 lg:ml-64'
export const sidebarHeaderClass =
  'sticky top-0 z-20 flex items-center gap-2 border-b border-korecha-border bg-white/90 px-4 py-3 backdrop-blur sm:px-6 lg:px-8'
export const sidebarContentClass = 'min-h-screen px-4 py-6 sm:px-6 lg:px-10 lg:py-8'
