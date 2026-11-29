import { useMemo, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FileBarChart,
  Fingerprint,
  LayoutDashboard,
  Radar,
  Search,
  Settings,
  CornerDownLeft,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Modal } from '@/components/common/Modal'
import { useInvestigations } from '@/context/investigations-context'
import { cn } from '@/utils/cn'
import { formatRelativeTime } from '@/utils/format'

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
}

interface PaletteItem {
  id: string
  group: 'Navigate' | 'Investigations'
  label: string
  hint: string
  icon: LucideIcon
  to: string
}

const NAVIGATION_ITEMS: PaletteItem[] = [
  { id: 'nav-dashboard', group: 'Navigate', label: 'Dashboard', hint: 'Overview and recent activity', icon: LayoutDashboard, to: '/' },
  { id: 'nav-new', group: 'Navigate', label: 'New investigation', hint: 'Run an authorised lookup', icon: Radar, to: '/investigate' },
  { id: 'nav-investigations', group: 'Navigate', label: 'Investigations', hint: 'Browse investigation history', icon: Fingerprint, to: '/investigations' },
  { id: 'nav-reports', group: 'Navigate', label: 'Reports', hint: 'Export and print reports', icon: FileBarChart, to: '/reports' },
  { id: 'nav-settings', group: 'Navigate', label: 'Settings', hint: 'Connectors and retention', icon: Settings, to: '/settings' },
]

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const { investigations } = useInvestigations()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const items = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()
    const matches = (value: string) => value.toLowerCase().includes(normalizedQuery)

    const navigation = NAVIGATION_ITEMS.filter(
      (item) => !normalizedQuery || matches(item.label) || matches(item.hint),
    )

    const investigationItems: PaletteItem[] = investigations
      .filter(
        (investigation) =>
          !normalizedQuery ||
          matches(investigation.identifier.value) ||
          matches(investigation.id) ||
          matches(investigation.identifier.type),
      )
      .slice(0, 6)
      .map((investigation) => ({
        id: investigation.id,
        group: 'Investigations',
        label: investigation.identifier.value,
        hint: `${investigation.id} · ${(investigation.results ?? []).length} profiles · ${formatRelativeTime(investigation.createdAt)}`,
        icon: Fingerprint,
        to: `/investigations/${investigation.id}`,
      }))

    return [...navigation, ...investigationItems]
  }, [query, investigations])

  const go = (item: PaletteItem) => {
    navigate(item.to)
    onClose()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((current) => Math.min(current + 1, items.length - 1))
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((current) => Math.max(current - 1, 0))
    }
    if (event.key === 'Enter' && items[activeIndex]) {
      event.preventDefault()
      go(items[activeIndex])
    }
  }

  const groups: PaletteItem['group'][] = ['Navigate', 'Investigations']

  return (
    <Modal open={open} onClose={onClose} className="max-w-xl" labelledBy="command-palette-title">
      <h2 id="command-palette-title" className="sr-only">
        Command palette
      </h2>
      <div className="flex items-center gap-3 border-b border-line-soft px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
        <input
          autoFocus
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
          }}
          onKeyDown={handleKeyDown}
          placeholder="Search investigations or jump to…"
          className="min-w-0 flex-1 bg-transparent text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none"
          aria-label="Search investigations or navigate"
          role="combobox"
          aria-expanded="true"
          aria-controls="command-palette-results"
          aria-activedescendant={items[activeIndex] ? `palette-${items[activeIndex].id}` : undefined}
        />
        <kbd className="kbd">ESC</kbd>
      </div>

      <div id="command-palette-results" className="max-h-[52vh] overflow-y-auto p-2" role="listbox">
        {items.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-sm font-medium text-slate-300">No matches found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try an investigation ID such as FX-2026-0148, or a username.
            </p>
          </div>
        ) : (
          groups.map((group) => {
            const groupItems = items.filter((item) => item.group === group)
            if (groupItems.length === 0) return null
            return (
              <div key={group} className="mb-1">
                <p className="px-2.5 pb-1 pt-2 text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-600">
                  {group}
                </p>
                {groupItems.map((item) => {
                  const Icon = item.icon
                  const isActive = items[activeIndex]?.id === item.id
                  return (
                    <button
                      key={item.id}
                      id={`palette-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(items.findIndex((entry) => entry.id === item.id))}
                      onClick={() => go(item)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors',
                        isActive ? 'bg-accent/[0.08]' : 'hover:bg-ink-750/60',
                      )}
                    >
                      <span
                        className={cn(
                          'grid h-7 w-7 shrink-0 place-items-center rounded-md border',
                          isActive
                            ? 'border-accent/25 bg-accent/10 text-accent'
                            : 'border-line bg-ink-800 text-slate-500',
                        )}
                      >
                        <Icon className="h-3.5 w-3.5" aria-hidden />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[12px] font-medium text-slate-200">
                          {item.label}
                        </span>
                        <span className="block truncate text-[10px] text-slate-500">{item.hint}</span>
                      </span>
                      {isActive ? <CornerDownLeft className="h-3 w-3 shrink-0 text-slate-500" aria-hidden /> : null}
                    </button>
                  )
                })}
              </div>
            )
          })
        )}
      </div>

      <div className="flex items-center justify-between border-t border-line-soft px-4 py-2.5">
        <span className="flex items-center gap-2 text-[9px] text-slate-600">
          <span className="flex items-center gap-1">
            <kbd className="kbd">↑</kbd>
            <kbd className="kbd">↓</kbd>
            navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="kbd">↵</kbd>
            select
          </span>
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-slate-600">
          Local development data
        </span>
      </div>
    </Modal>
  )
}
