import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react'
import type { DiscoveryStatus, PlatformKey } from '@/types'
import { DISCOVERY_STATUSES } from '@/types'
import { PLATFORM_LIST, PLATFORMS } from '@/data/platforms'
import { cn } from '@/utils/cn'

export type StatusFilter = 'all' | DiscoveryStatus
export type SortOption = 'confidence' | 'platform' | 'checked'

interface ResultsFiltersProps {
  query: string
  onQueryChange: (value: string) => void
  platform: 'all' | PlatformKey
  onPlatformChange: (value: 'all' | PlatformKey) => void
  status: StatusFilter
  onStatusChange: (value: StatusFilter) => void
  sort: SortOption
  onSortChange: (value: SortOption) => void
  counts: Record<'all' | DiscoveryStatus, number>
  onReset: () => void
  isFiltered: boolean
}

const STATUS_LABELS: Record<StatusFilter, string> = {
  all: 'All',
  found: 'Found',
  'not-found': 'Not found',
  error: 'Error',
}

export function ResultsFilters({
  query,
  onQueryChange,
  platform,
  onPlatformChange,
  status,
  onStatusChange,
  sort,
  onSortChange,
  counts,
  onReset,
  isFiltered,
}: ResultsFiltersProps) {
  return (
    <div className="border-b border-line-soft px-4 py-3 sm:px-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-0 flex-1 sm:flex-none">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
              aria-hidden
            />
            <input
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Filter profiles, sources or notes…"
              className="input h-8 w-full pl-8 text-[11px] sm:w-60"
              aria-label="Filter results"
            />
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="platform-filter" className="sr-only">
              Filter by platform
            </label>
            <select
              id="platform-filter"
              value={platform}
              onChange={(event) => onPlatformChange(event.target.value as 'all' | PlatformKey)}
              className="select"
            >
              <option value="all">All platforms</option>
              {PLATFORM_LIST.map((entry) => (
                <option key={entry.key} value={entry.key}>
                  {entry.name}
                </option>
              ))}
            </select>

            <label htmlFor="sort-filter" className="sr-only">
              Sort results
            </label>
            <select
              id="sort-filter"
              value={sort}
              onChange={(event) => onSortChange(event.target.value as SortOption)}
              className="select"
            >
              <option value="confidence">Confidence</option>
              <option value="platform">Platform</option>
              <option value="checked">Recently checked</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <SlidersHorizontal className="mr-1 hidden h-3 w-3 text-slate-600 sm:block" aria-hidden />
          {(['all', ...DISCOVERY_STATUSES] as StatusFilter[]).map((entry) => (
            <button
              key={entry}
              type="button"
              onClick={() => onStatusChange(entry)}
              className={cn('chip', status === entry && 'chip-active')}
              aria-pressed={status === entry}
            >
              {STATUS_LABELS[entry]}
              <span
                className={cn(
                  'rounded bg-ink-900/70 px-1 font-mono text-[9px] tabular-nums',
                  status === entry ? 'text-cyan-200/80' : 'text-slate-500',
                )}
              >
                {counts[entry]}
              </span>
            </button>
          ))}

          {isFiltered ? (
            <button
              type="button"
              onClick={onReset}
              className="ml-1 inline-flex items-center gap-1 rounded px-1.5 py-1 text-[10px] text-slate-400 transition-colors hover:text-cyan-200"
            >
              <RotateCcw className="h-3 w-3" aria-hidden />
              Reset
            </button>
          ) : null}
        </div>
      </div>

      <p className="mt-2 text-[9px] text-slate-600 xl:hidden">
        Filtering {counts.all} records across {Object.keys(PLATFORMS).length} supported platforms.
      </p>
    </div>
  )
}
