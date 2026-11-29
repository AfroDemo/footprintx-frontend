import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Fingerprint, Radar, RotateCcw, Search, ShieldCheck } from 'lucide-react'
import type { InvestigationStatus } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { InvestigationStatusBadge } from '@/components/common/Badge'
import { ConfidenceBar } from '@/components/common/ConfidenceBar'
import { EmptyState } from '@/components/common/EmptyState'
import { listInvestigations } from '@/services/investigationService'
import {
  formatDateTime,
  formatDuration,
  formatRelativeTime,
  identifierTypeLabel,
} from '@/utils/format'
import { cn } from '@/utils/cn'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

type StatusFilter = 'all' | InvestigationStatus

const STATUS_OPTIONS: StatusFilter[] = [
  'all',
  'completed',
  'completed_with_errors',
  'failed',
  'running',
]
const STATUS_LABELS: Record<StatusFilter, string> = {
  all: 'All',
  completed: 'Completed',
  completed_with_errors: 'Completed with errors',
  failed: 'Failed',
  running: 'Running',
}

export function InvestigationsPage() {
  useDocumentTitle('Investigations')
  const [investigations, setInvestigations] = useState<import('@/types').Investigation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await listInvestigations()
        if (!cancelled) setInvestigations(data)
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load investigations')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return investigations.filter((investigation) => {
      const matchesStatus = status === 'all' || investigation.status === status
      const matchesQuery =
        !normalized ||
        investigation.identifier.value.toLowerCase().includes(normalized) ||
        investigation.id.toLowerCase().includes(normalized) ||
        investigation.identifier.type.includes(normalized)
      return matchesStatus && matchesQuery
    })
  }, [investigations, query, status])

  const isFiltered = query.trim().length > 0 || status !== 'all'

  const stats = investigations.reduce(
    (acc, inv) => {
      acc.total++
      acc.found += (inv.results ?? []).filter((r) => r.discoveryStatus === 'found').length
      return acc
    },
    { total: 0, found: 0 },
  )

  if (loading) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Case history"
          title="Investigations"
          description="Loading investigation history from the backend."
        />
        <div className="panel p-8 text-center">
          <p className="text-[11px] text-slate-500">Loading investigations…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Case history"
          title="Unable to load investigations"
          description={error}
        />
        <div className="panel">
          <EmptyState
            icon={Fingerprint}
            title="Unable to load investigation history"
            description={error}
            action={
              <Link to="/investigate" className="btn btn-primary btn-sm">
                New investigation
              </Link>
            }
          />
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Case history"
        title="Investigations"
        description="Every investigation is retained as an auditable record with its identifier, connector coverage and normalised results."
        actions={
          <Link to="/investigate" className="btn btn-primary">
            <Radar className="h-4 w-4" aria-hidden />
            New investigation
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Total investigations', value: stats.total },
          { label: 'Profiles found', value: stats.found },
        ].map((item) => (
          <div key={item.label} className="panel flex items-center gap-3 px-4 py-3.5">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden />
            <div className="min-w-0">
              <p className="text-[9px] font-medium uppercase tracking-[0.1em] text-slate-500">
                {item.label}
              </p>
              <p className="mt-0.5 text-lg font-semibold tabular-nums leading-tight text-slate-50">
                {item.value}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="panel overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line-soft px-4 py-3.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
              aria-hidden
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by identifier or investigation ID…"
              className="input h-8 w-full pl-9 text-[11px] sm:w-72"
              aria-label="Search investigations"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_OPTIONS.map((entry) => (
              <button
                key={entry}
                type="button"
                onClick={() => setStatus(entry)}
                className={cn(
                  'chip',
                  status === entry && 'chip-active',
                )}
                aria-pressed={status === entry}
              >
                {STATUS_LABELS[entry]}
                <span className="rounded bg-ink-900/70 px-1 font-mono text-[9px] tabular-nums text-slate-500">
                  {filtered.filter((i) => i.status === entry).length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={isFiltered ? Search : Fingerprint}
            title={isFiltered ? 'No investigations match these filters' : 'No investigations yet'}
            description={
              isFiltered
                ? 'Adjust the search term or status filter to see more records.'
                : 'Start your first investigation with a username, email address or phone number.'
            }
            action={
              isFiltered ? (
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => {
                    setQuery('')
                    setStatus('all')
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden />
                  Clear filters
                </button>
              ) : (
                <Link to="/investigate" className="btn btn-primary btn-sm">
                  Start an investigation
                </Link>
              )
            }
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Investigation</th>
                    <th scope="col">Identifier</th>
                    <th scope="col">Status</th>
                    <th scope="col">Profiles</th>
                    <th scope="col">Mean confidence</th>
                    <th scope="col">Created</th>
                    <th scope="col" className="w-10">
                      <span className="sr-only">Open</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((investigation) => {
                    const results = investigation.results ?? []
                    const found = results.filter(
                      (r) => r.discoveryStatus === 'found',
                    ).length
                    const avgConf =
                      results.length === 0
                        ? 0
                        : Math.round(
                            results.reduce(
                              (sum, r) => sum + r.confidence,
                              0,
                            ) / results.length,
                          )
                    return (
                      <tr key={investigation.id}>
                        <td className="whitespace-nowrap">
                          <Link
                            to={`/investigations/${investigation.id}`}
                            className="link font-mono text-[11px]"
                          >
                            {investigation.id}
                          </Link>
                          <p className="mt-0.5 text-[9px] capitalize text-slate-600">
                            {investigation.depth} · {formatDuration(investigation.durationMs)}
                          </p>
                        </td>
                        <td className="max-w-[240px]">
                          <p className="truncate font-mono text-[11px] text-slate-200">
                            {investigation.identifier.value}
                          </p>
                          <p className="mt-0.5 text-[9px] text-slate-600">
                            {identifierTypeLabel(investigation.identifier.type)}
                          </p>
                        </td>
                        <td>
                          <InvestigationStatusBadge status={investigation.status} />
                        </td>
                        <td className="whitespace-nowrap">
                          <span className="text-[11px] tabular-nums text-slate-200">{found}</span>
                          <span className="ml-1 text-[9px] text-slate-500">
                            · profiles found
                          </span>
                        </td>
                        <td>
                          <ConfidenceBar score={avgConf} />
                        </td>
                        <td className="whitespace-nowrap">
                          <span
                            className="text-[10px] text-slate-500"
                            title={formatDateTime(investigation.createdAt)}
                          >
                            {formatRelativeTime(investigation.createdAt)}
                          </span>
                        </td>
                        <td>
                          <Link
                            to={`/investigations/${investigation.id}`}
                            className="icon-btn h-7 w-7"
                            aria-label={`Open investigation ${investigation.id}`}
                          >
                            <ArrowUpRight className="h-3 w-3" />
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-line-soft/70 md:hidden">
              {filtered.map((investigation) => {
                const results = investigation.results ?? []
                const found = results.filter(
                  (r) => r.discoveryStatus === 'found',
                ).length
                return (
                  <Link
                    key={investigation.id}
                    to={`/investigations/${investigation.id}`}
                    className="block p-4 transition-colors hover:bg-ink-750/30"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-slate-500">
                        {investigation.id}
                      </span>
                      <InvestigationStatusBadge status={investigation.status} />
                    </div>
                    <p className="mt-2 truncate font-mono text-[12px] text-slate-200">
                      {investigation.identifier.value}
                    </p>
                    <div className="mt-2 flex items-center gap-3 text-[10px] text-slate-500">
                      <span>{found} profiles found</span>
                      <span className="text-slate-700">·</span>
                      <span>{formatRelativeTime(investigation.createdAt)}</span>
                    </div>
                  </Link>
                )
              })}
            </div>
          </>
        )}

        <div className="flex items-center justify-between border-t border-line-soft px-5 py-2.5">
          <span className="text-[10px] text-slate-600">
            Showing {filtered.length} of {investigations.length} investigations
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-slate-600">
            Real API data
          </span>
        </div>
      </div>

      <div className="flex items-center justify-end">
        <Link
          to="/investigate"
          className="inline-flex items-center gap-1 text-[10px] text-slate-500 transition-colors hover:text-cyan-200"
        >
          Start new investigation
          <ArrowUpRight className="h-3 w-3" aria-hidden />
        </Link>
      </div>
    </div>
  )
}
