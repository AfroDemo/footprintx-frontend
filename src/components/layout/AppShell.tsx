import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { Sidebar } from './Sidebar'
import { Topbar } from './Topbar'
import { CommandPalette } from './CommandPalette'
import { readStorage, writeStorage } from '@/services/storage'
import { cn } from '@/utils/cn'

const SIDEBAR_KEY = 'footprintx.sidebar.collapsed'

export function AppShell() {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState<boolean>(() => readStorage(SIDEBAR_KEY, false))
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    writeStorage(SIDEBAR_KEY, collapsed)
  }, [collapsed])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [mobileOpen])

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPaletteOpen((current) => !current)
      }
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [])

  return (
    <div className="relative min-h-dvh">
      <div className="pointer-events-none fixed inset-0 z-0" aria-hidden>
        <div className="absolute inset-0 bg-radial-fade" />
        <div className="absolute inset-x-0 top-0 h-[420px] bg-grid opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      </div>

      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((current) => !current)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div
        className={cn(
          'relative z-10 flex min-h-dvh flex-col transition-[padding] duration-200',
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-[260px]',
        )}
      >
        <Topbar onOpenMobile={() => setMobileOpen(true)} onOpenSearch={() => setPaletteOpen(true)} />
        <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <Outlet key={location.pathname} />
        </main>
        <footer className="no-print border-t border-line/40 px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-col gap-1 text-[10px] text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <span>FootprintX v0.1.0 · Frontend checkpoint · Synthetic demonstration data</span>
            <span className="font-mono uppercase tracking-[0.08em]">
              Public sources only · Authorised investigations
            </span>
          </div>
        </footer>
      </div>

      {paletteOpen ? (
        <CommandPalette open onClose={() => setPaletteOpen(false)} />
      ) : null}
    </div>
  )
}