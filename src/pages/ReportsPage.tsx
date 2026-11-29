import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Download,
  FileBarChart,
  FileJson,
  FileText,
  Radar,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react'
import type { InvestigationStatus } from '@/types'
import { PageHeader } from '@/components/layout/PageHeader'
import { InvestigationStatusBadge } from '@/components/common/Badge'
import { EmptyState } from '@/components/common/EmptyState'
import { reportIdFor } from '@/utils/report'
import { listInvestigations, exportInvestigation } from '@/services/investigationService'
import { useToast } from '@/context/toast-context'
import { getDashboardStats, getInvestigationStats } from '@/utils/stats'
import { formatDate, formatRelativeTime, identifierTypeLabel } from '@/utils/format'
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

export function ReportsPage() {
  useDocumentTitle('Reports')
  const [investigations, setInvestigations] = useState<import('@/types').Investigation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const { pushToast } = useToast()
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
          setError(err instanceof Error ? err.message : 'Failed to load reports')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const stats = getDashboardStats(investigations)

  const counts = useMemo(() => {
    const base: Record<StatusFilter, number> = {
      all: investigations.length,
      completed: 0,
      completed_with_errors: 0,
      failed: 0,
      running: 0,
    }
    investigations.forEach((investigation) => {
      base[investigation.status] += 1
    })
    return base
  }, [investigations])

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return investigations.filter((investigation) => {
      const matchesStatus = status === 'all' || investigation.status === status
      const matchesQuery =
        !normalized ||
        investigation.identifier.value.toLowerCase().includes(normalized) ||
        investigation.id.toLowerCase().includes(normalized) ||
        reportIdFor(investigation).toLowerCase().includes(normalized)
      return matchesStatus && matchesQuery
    })
  }, [investigations, query, status])

  const isFiltered = query.trim().length > 0 || status !== 'all'

  const handleExportOne = async (id: string) => {
    try {
      await exportInvestigation(id)
      const investigation = investigations.find((entry) => entry.id === id)
      pushToast({
        title: 'Report exported',
        description: `${investigation?.id ?? id}-report.json`,
        variant: 'success',
      })
    } catch (err) {
      pushToast({
        title: 'Export failed',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'error',
      })
    }
  }

  const handleExportAll = async () => {
    try {
      for (const investigation of investigations) {
        await exportInvestigation(investigation.id)
      }
      pushToast({
        title: 'All reports exported',
        description: `${investigations.length} reports exported as JSON.`,
        variant: 'success',
      })
    } catch (err) {
      pushToast({
        title: 'Export failed',
        description: err instanceof Error ? err.message : 'Unknown error',
        variant: 'error',
      })
    }
  }

  if (loading) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Report library"
          title="Investigation reports"
          description="Loading reports from the backend."
        />
        <div className="panel p-8 text-center">
          <p className="text-[11px] text-slate-500">Loading reports…</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Report library"
          title="Unable to load reports"
          description={error}
        />
        <div className="panel">
          <EmptyState
            icon={FileBarChart}
            title="Unable to load reports"
            description={error}
            action={
              <Link to="/investigate" className="btn btn-primary btn-sm">
                Start an investigation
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
        eyebrow="Report library"
        title="Investigation reports"
        description="Review retained investigation records, export machine-readable JSON and print an A4-ready report for authorised case files."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportAll}
              className="btn btn-outline"
              disabled={loading}
            >
              <Download className="h-3.5 w-3.5" aria-hidden />
              Export all
            </button>
            <Link to="/investigate" className="btn btn-primary">
              <Radar className="h-4 w-4" aria-hidden />
              New investigation
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: 'Reports available', value: stats.totalInvestigations, icon: FileBarChart, tone: 'text-accent' },
          { label: 'Profiles found', value: stats.foundMatches, icon: ShieldCheck, tone: 'text-emerald-300' },
          { label: 'Mean confidence', value: stats.averageConfidence === null ? 'N/A' : `${stats.averageConfidence}%`, icon: FileText, tone: 'text-slate-300' },
        ].map((item) => {
          const Icon = item.icon
          return (
            <div key={item.label} className="panel flex items-center gap-3 px-4 py-3.5">
              <Icon className={cn('h-4 w-4 shrink-0', item.tone)} aria-hidden />
              <div className="min-w-0">
                <p className="text-[9px] font-medium uppercase tracking-[0.1em] text-slate-500">
                  {item.label}
                </p>
                <p className="mt-0.5 text-lg font-semibold tabular-nums leading-tight text-slate-50">
                  {item.value}
                </p>
              </div>
            </div>
          )
        })}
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
              placeholder="Search reports or identifiers…"
              className="input h-8 w-full pl-9 text-[11px] sm:w-72"
              aria-label="Search reports"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {STATUS_OPTIONS.map((entry) => (
              <button
                key={entry}
                type="button"
                onClick={() => setStatus(entry)}
                className={cn('chip', status === entry && 'chip-active')}
                aria-pressed={status === entry}
              >
                {STATUS_LABELS[entry]}
                <span className="rounded bg-ink-900/70 px-1 font-mono text-[9px] tabular-nums text-slate-500">
                  {counts[entry]}
                </span>
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <EmptyState
            icon={isFiltered ? Search : FileBarChart}
            title={isFiltered ? 'No reports match these filters' : 'No reports available'}
            description={
              isFiltered
                ? 'Adjust the search term or status filter to find a report.'
                : 'Complete an investigation to generate your first report.'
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
                    <th scope="col">Report</th>
                    <th scope="col">Identifier</th>
                    <th scope="col">Status</th>
                    <th scope="col">Profiles</th>
                    <th scope="col">Generated</th>
                    <th scope="col" className="text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((investigation) => {
                    const reportStats = getInvestigationStats(investigation)
                    return (
                      <tr key={investigation.id}>
                        <td className="whitespace-nowrap">
                          <Link
                            to={`/reports/${investigation.id}`}
                            className="link font-mono text-[11px]"
                          >
                            {reportIdFor(investigation)}
                          </Link>
                          <p className="mt-0.5 font-mono text-[9px] text-slate-600">{investigation.id}</p>
                        </td>
                        <td className="max-w-[220px]">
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
                          <span className="text-[11px] tabular-nums text-slate-200">
                            {reportStats.total}
                          </span>
                          <span className="ml-1 text-[9px] text-slate-500">
                            · {reportStats.found} found
                          </span>
                        </td>
                        <td className="whitespace-nowrap">
                          <span className="text-[10px] text-slate-400">
                            {formatDate(investigation.createdAt)}
                          </span>
                          <p className="mt-0.5 text-[9px] text-slate-600">
                            {formatRelativeTime(investigation.createdAt)}
                          </p>
                        </td>
                        <td>
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              to={`/reports/${investigation.id}`}
                              className="icon-btn h-7 w-7"
                              aria-label={`Open report ${reportIdFor(investigation)}`}
                              title="Open report"
                            >
                              <FileText className="h-3 w-3" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleExportOne(investigation.id)}
                              className="icon-btn h-7 w-7"
                              aria-label={`Export ${investigation.id} as JSON`}
                              title="Export JSON"
                            >
                              <FileJson className="h-3 w-3" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <div className="divide-y divide-line-soft/70 md:hidden">
              {filtered.map((investigation) => {
                const reportStats = getInvestigationStats(investigation)
                return (
                  <div key={investigation.id} className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] text-slate-500">
                        {reportIdFor(investigation)}
                      </span>
                      <InvestigationStatusBadge status={investigation.status} />
                    </div>
                    <p className="mt-2 truncate font-mono text-[12px] text-slate-200">
                      {investigation.identifier.value}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-500">
                      {reportStats.total} profiles · {reportStats.found} found ·{' '}
                      {formatDate(investigation.createdAt)}
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                      <Link
                        to={`/reports/${investigation.id}`}
                        className="btn btn-outline btn-sm flex-1"
                      >
                        <FileText className="h-3 w-3" aria-hidden />
                        Open report
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleExportOne(investigation.id)}
                        className="btn btn-outline btn-sm"
                        aria-label={`Export ${investigation.id} as JSON`}
                      >
                        <Download className="h-3 w-3" aria-hidden />
                        JSON
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-5 py-2.5">
          <span className="text-[10px] text-slate-600">
            Showing {filtered.length} of {investigations.length} reports
          </span>
          <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-slate-600">
            Real API data
          </span>
        </div>
      </div>

      <div className="flex items-center justify-end">
        <Link
          to="/investigations"
          className="inline-flex items-center gap-1 text-[10px] text-slate-500 transition-colors hover:text-cyan-200"
        >
          View all investigations
          <ArrowUpRight className="h-3 w-3" aria-hidden />
        </Link>
      </div>
    </div>
  )
}
