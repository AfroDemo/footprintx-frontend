import { NavLink } from 'react-router-dom'
import {
  Building2,
  FileBarChart,
  Fingerprint,
  LayoutDashboard,
  PanelLeftClose,
  PanelLeftOpen,
  Radar,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react'
import { Logo } from './Logo'
import { cn } from '@/utils/cn'
import { Tooltip } from '@/components/common/Tooltip'

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/investigate', label: 'New investigation', icon: Radar, end: false },
  { to: '/investigations', label: 'Investigations', icon: Fingerprint, end: false },
  { to: '/reports', label: 'Reports', icon: FileBarChart, end: false },
  { to: '/settings', label: 'Settings', icon: Settings, end: false },
]

interface SidebarProps {
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }: SidebarProps) {
  return (
    <>
      {mobileOpen ? (
        <div
          className="fixed inset-0 z-40 bg-ink-950/75 backdrop-blur-sm lg:hidden"          onClick={onCloseMobile}
          aria-hidden
        />
      ) : null}

      <aside
        className={cn(
          'no-print fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-line/70 bg-ink-900/95 backdrop-blur-xl transition-[width,transform] duration-200 lg:translate-x-0',
          collapsed ? 'lg:w-[76px]' : 'lg:w-[260px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-label="Primary navigation"
      >
        <div className={cn('flex h-16 shrink-0 items-center border-b border-line/60 px-4', collapsed && 'lg:px-4')}>
          <div className="flex w-full items-center justify-between gap-2">
            <Logo textClassName={cn(collapsed && 'lg:hidden')} />
            <button
              type="button"
              onClick={onCloseMobile}
              className="icon-btn lg:hidden"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className={cn('px-3 pb-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-slate-600', collapsed && 'lg:hidden')}>
            Workspace
          </p>
          <div className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const content = (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors',
                      isActive
                        ? 'bg-accent/[0.08] text-cyan-100'
                        : 'text-slate-400 hover:bg-ink-750/60 hover:text-slate-100',
                      collapsed && 'lg:justify-center lg:px-0',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive ? (
                        <span
                          className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                          aria-hidden
                        />
                      ) : null}
                      <Icon
                        className={cn(
                          'h-4 w-4 shrink-0 transition-colors',
                          isActive ? 'text-accent' : 'text-slate-500 group-hover:text-slate-300',
                        )}
                        aria-hidden
                      />
                      <span className={cn('truncate', collapsed && 'lg:hidden')}>{item.label}</span>
                    </>
                  )}
                </NavLink>
              )

              if (!collapsed) return content
              return (
                <Tooltip key={item.to} label={item.label} className="w-full [&>a]:w-full">
                  {content}
                </Tooltip>
              )
            })}
          </div>

          <div className={cn('mt-6', collapsed && 'lg:hidden')}>
            <div className="rounded-lg border border-line-soft bg-ink-850/50 p-3">
              <div className="flex items-center gap-2">
                <Building2 className="h-3.5 w-3.5 text-slate-500" aria-hidden />
                <span className="text-[11px] font-medium text-slate-300">Demo workspace</span>
              </div>
              <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">
                Technical assignment · frontend checkpoint. Synthetic data only.
              </p>
              <div className="mt-2.5 flex items-center gap-1.5">
                <ShieldCheck className="h-3 w-3 text-accent/70" aria-hidden />
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500">
                  Authorised use
                </span>
              </div>
            </div>
          </div>
        </nav>

        <div className="shrink-0 border-t border-line/60 p-3">
          <div
            className={cn(
              'rounded-lg border border-line-soft bg-ink-850/60 p-3',
              collapsed && 'lg:flex lg:items-center lg:justify-center lg:border-0 lg:bg-transparent lg:p-0',
            )}
          >
            <div className={cn('flex items-center gap-2', collapsed && 'lg:justify-center')}>
              <span className="relative flex h-1.5 w-1.5" aria-hidden>
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-verified opacity-60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-verified" />
              </span>
              <span className={cn('text-[11px] font-medium text-slate-300', collapsed && 'lg:hidden')}>
                Connectors online
              </span>
              <span className={cn('ml-auto font-mono text-[10px] text-slate-500', collapsed && 'lg:hidden')}>
                7/8
              </span>
            </div>
            <div className={cn('mt-2 h-1 overflow-hidden rounded-full bg-ink-700', collapsed && 'lg:hidden')}>
              <div className="h-full w-[87%] rounded-full bg-gradient-to-r from-teal to-accent" />
            </div>
            <p className={cn('mt-2 text-[10px] text-slate-500', collapsed && 'lg:hidden')}>
              Mastodon degraded · 1,840 ms
            </p>
          </div>

          <div className={cn('mt-3 flex items-center justify-between px-1', collapsed && 'lg:justify-center')}>
            <span className={cn('font-mono text-[9px] uppercase tracking-[0.1em] text-slate-600', collapsed && 'lg:hidden')}>
              v0.1.0 · demo
            </span>
            <button
              type="button"
              onClick={onToggleCollapse}
              className="icon-btn hidden h-7 w-7 lg:inline-flex"
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {collapsed ? <PanelLeftOpen className="h-3.5 w-3.5" /> : <PanelLeftClose className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
