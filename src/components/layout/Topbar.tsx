import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Bell,
  ChevronRight,
  FileJson,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  TriangleAlert,
  User,
} from 'lucide-react'
import { cn } from '@/utils/cn'

interface TopbarProps {
  onOpenMobile: () => void
  onOpenSearch: () => void
}

const SECTION_LABELS: Array<{ prefix: string; label: string }> = [
  { prefix: '/investigations', label: 'Investigations' },
  { prefix: '/investigate', label: 'New investigation' },
  { prefix: '/reports', label: 'Reports' },
  { prefix: '/settings', label: 'Settings' },
  { prefix: '/', label: 'Dashboard' },
]

function getSectionLabel(pathname: string): string {
  return SECTION_LABELS.find((entry) => pathname === entry.prefix || pathname.startsWith(`${entry.prefix}/`))?.label ?? 'Dashboard'
}

const NOTIFICATIONS = [
  {
    id: 'n1',
    title: 'Mastodon connector degraded',
    body: 'Median latency is 1,840 ms — above the 1,200 ms threshold.',
    time: '12m ago',
    tone: 'warning' as const,
    icon: TriangleAlert,
  },
  {
    id: 'n2',
    title: 'Report export completed',
    body: 'FX-2026-0148 was exported as JSON (4.2 KB).',
    time: '1h ago',
    tone: 'info' as const,
    icon: FileJson,
  },
  {
    id: 'n3',
    title: 'Local development active',
    body: 'All records come from live public API queries. Connector calls are real.',
    time: '2h ago',
    tone: 'info' as const,
    icon: ShieldCheck,
  },
]

const TONE_STYLES = {
  warning: 'border-possible/20 bg-possible/10 text-possible',
  info: 'border-accent/20 bg-accent/10 text-accent',
  neutral: 'border-line bg-ink-750 text-slate-400',
}

export function Topbar({ onOpenMobile, onOpenSearch }: TopbarProps) {
  const location = useLocation()
  const [openMenu, setOpenMenu] = useState<'notifications' | 'profile' | null>(null)
  const [unread, setUnread] = useState(true)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!openMenu) return
    const handlePointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener('mousedown', handlePointerDown)
    return () => document.removeEventListener('mousedown', handlePointerDown)
  }, [openMenu])

  return (
    <header className="no-print sticky top-0 z-30 border-b border-line/60 bg-ink-950/75 backdrop-blur-xl">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onOpenMobile}
          className="icon-btn -ml-2 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>

        <div className="hidden items-center gap-2 text-[11px] sm:flex">
          <span className="text-slate-500">Workspace</span>
          <ChevronRight className="h-3 w-3 text-slate-600" aria-hidden />
          <span className="font-medium text-slate-300">{getSectionLabel(location.pathname)}</span>
        </div>

        <span className="ml-1 inline-flex items-center gap-1.5 rounded-md border border-accent-500/20 bg-accent-500/[0.06] px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-accent-300/90 sm:ml-2">
          <span className="h-1 w-1 rounded-full bg-accent-500" aria-hidden />
          Local
        </span>

        <div className="ml-auto flex items-center gap-1 sm:gap-2" ref={menuRef}>
          <button
            type="button"
            onClick={onOpenSearch}
            className="hidden items-center gap-2 rounded-lg border border-line bg-ink-850/50 px-3 py-1.5 text-[11px] text-slate-500 transition-colors hover:border-ink-600 hover:text-slate-300 sm:flex"
            aria-label="Search investigations"
          >
            <Search className="h-3.5 w-3.5" aria-hidden />
            <span className="hidden md:inline">Search investigations</span>
            <kbd className="kbd ml-2 hidden md:inline-flex">⌘K</kbd>
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            className="icon-btn sm:hidden"
            aria-label="Search investigations"
          >
            <Search className="h-4 w-4" />
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setOpenMenu((current) => (current === 'notifications' ? null : 'notifications'))
                setUnread(false)
              }}
              className={cn('icon-btn relative', openMenu === 'notifications' && 'bg-ink-750 text-slate-200')}
              aria-label="Notifications"
              aria-expanded={openMenu === 'notifications'}
            >
              <Bell className="h-4 w-4" />
              {unread ? (
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-accent ring-2 ring-ink-950" aria-hidden />
              ) : null}
            </button>

            {openMenu === 'notifications' ? (
              <div className="panel absolute right-0 top-[calc(100%+10px)] w-[min(88vw,340px)] overflow-hidden">
                <div className="flex items-center justify-between border-b border-line-soft px-4 py-3">
                  <p className="text-xs font-semibold text-slate-200">Notifications</p>
                  <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500">
                    3 updates
                  </span>
                </div>
                <div className="max-h-[320px] overflow-y-auto">
                  {NOTIFICATIONS.map((notification) => {
                    const Icon = notification.icon
                    return (
                      <div
                        key={notification.id}
                        className="flex gap-3 border-b border-line-soft/70 px-4 py-3 last:border-0"
                      >
                        <span
                          className={cn(
                            'mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md border',
                            TONE_STYLES[notification.tone],
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold text-slate-200">{notification.title}</p>
                          <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{notification.body}</p>
                          <p className="mt-1 font-mono text-[9px] text-slate-600">{notification.time}</p>
                        </div>
                      </div>
                    )
                  })}
                </div>
                <Link
                  to="/settings"
                  onClick={() => setOpenMenu(null)}
                  className="block border-t border-line-soft px-4 py-2.5 text-center text-[10px] font-medium text-slate-400 transition-colors hover:bg-ink-750/50 hover:text-slate-200"
                >
                  Manage connectors in settings
                </Link>
              </div>
            ) : null}
          </div>

          <span className="mx-1 hidden h-5 w-px bg-line sm:block" aria-hidden />

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu((current) => (current === 'profile' ? null : 'profile'))}
              className={cn(
                'flex items-center gap-2 rounded-lg py-1 pl-1 pr-2 transition-colors hover:bg-ink-750/60',
                openMenu === 'profile' && 'bg-ink-750/60',
              )}
              aria-label="Account menu"
              aria-expanded={openMenu === 'profile'}
            >
              <span className="grid h-7 w-7 place-items-center rounded-full border border-accent/25 bg-gradient-to-br from-cyan-500/30 to-teal-500/20 font-mono text-[10px] font-bold text-cyan-100">
                AM
              </span>
              <span className="hidden text-left md:block">
                <span className="block text-[11px] font-semibold leading-tight text-slate-200">A. Mercer</span>
                <span className="block text-[9px] leading-tight text-slate-500">Lead analyst</span>
              </span>
            </button>

            {openMenu === 'profile' ? (
              <div className="panel absolute right-0 top-[calc(100%+10px)] w-60 overflow-hidden">
                <div className="border-b border-line-soft px-4 py-3">
                  <p className="text-xs font-semibold text-slate-200">A. Mercer</p>
                  <p className="mt-0.5 font-mono text-[9px] text-slate-500">analyst@demo.footprintx.local</p>
                  <span className="mt-2 inline-flex items-center gap-1 rounded border border-amber-400/20 bg-amber-400/10 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-amber-300">
                    Demo workspace
                  </span>
                </div>
                <div className="p-1.5">
                  <Link
                    to="/settings"
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2 rounded-md px-2.5 py-2 text-[11px] text-slate-300 transition-colors hover:bg-ink-750 hover:text-white"
                  >
                    <Settings className="h-3.5 w-3.5 text-slate-500" aria-hidden />
                    Workspace settings
                  </Link>
                  <Link
                    to="/settings#about"
                    onClick={() => setOpenMenu(null)}
                    className="flex items-center gap-2 rounded-md px-2.5 py-2 text-[11px] text-slate-300 transition-colors hover:bg-ink-750 hover:text-white"
                  >
                    <User className="h-3.5 w-3.5 text-slate-500" aria-hidden />
                    About this build
                  </Link>
                </div>
                <div className="border-t border-line-soft px-4 py-2.5">
                  <p className="text-[9px] leading-relaxed text-slate-600">
                    Authentication is intentionally out of scope for this checkpoint.
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  )
}
