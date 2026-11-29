import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Download,
  FileText,
  Fingerprint,
  Radar,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import type { PlatformKey } from '@/types'
import { PLATFORMS } from '@/data/platforms'
import { PageHeader } from '@/components/layout/PageHeader'
import { DemoNotice } from '@/components/common/DemoNotice'
import { DemoBadge, InvestigationStatusBadge, WarningNote } from '@/components/common/Badge'
import { CopyButton } from '@/components/common/CopyButton'
import { EmptyState } from '@/components/common/EmptyState'
import { ResultsSummary } from '@/components/results/ResultsSummary'
import { ResultsFilters } from '@/components/results/ResultsFilters'
import type { SortOption, StatusFilter } from '@/components/results/ResultsFilters'
import { ResultsTable } from '@/components/results/ResultsTable'
import { AttributionPanel } from '@/components/results/AttributionPanel'
import { MethodologyPanel } from '@/components/results/MethodologyPanel'
import { useInvestigations } from '@/context/investigations-context'
import { useSettings } from '@/context/settings-context'
import { useToast } from '@/context/toast-context'
import { downloadInvestigationJson } from '@/services/export'
import { getInvestigationStats } from '@/utils/stats'
import {
  formatDateTime,
  formatDuration,
  identifierTypeLabel,
} from '@/utils/format'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function InvestigationPage() {
  const { id = '' } = useParams()
  const { getInvestigation } = useInvestigations()
  const { settings } = useSettings()
  const { pushToast } = useToast()
  const investigation = getInvestigation(id)

  useDocumentTitle(investigation ? investigation.identifier.value : 'Investigation not found')

  const [query, setQuery] = useState('')
  const [platform, setPlatform] = useState<'all' | PlatformKey>('all')
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [sort, setSort] = useState<SortOption>('confidence')

  const stats = useMemo(
    () =>
      investigation
        ? getInvestigationStats(investigation)
        : { total: 0, verified: 0, possible: 0, unverified: 0, averageConfidence: 0 },
    [investigation],
  )

  const counts = useMemo(
    () => ({
      all: stats.total,
      verified: stats.verified,
      possible: stats.possible,
      unverified: stats.unverified,
    }),
    [stats],
  )

  const filtered = useMemo(() => {
    if (!investigation) return []
    const normalized = query.trim().toLowerCase()
    const results = investigation.results.filter((result) => {
      const matchesPlatform = platform === 'all' || result.platform === platform
      const matchesStatus = statusFilter === 'all' || result.matchStatus === statusFilter
      const matchesQuery =
        !normalized ||
        (result.username ?? '').toLowerCase().includes(normalized) ||
        result.source.toLowerCase().includes(normalized) ||
        (result.note ?? '').toLowerCase().includes(normalized) ||
        PLATFORMS[result.platform].name.toLowerCase().includes(normalized)
      return matchesPlatform && matchesStatus && matchesQuery
    })

    return [...results].sort((a, b) => {
      if (sort === 'platform') {
        return PLATFORMS[a.platform].name.localeCompare(PLATFORMS[b.platform].name)
      }
      if (sort === 'checked') {
        return new Date(b.lastChecked).getTime() - new Date(a.lastChecked).getTime()
      }
      return b.confidence - a.confidence
    })
  }, [investigation, platform, query, sort, statusFilter])

  if (!investigation) {
    return (
      <div className="space-y-5">
        <PageHeader
          eyebrow="Investigation"
          title="Record not found"
          description="The requested investigation does not exist in this workspace."
        />
        <div className="panel">
          <EmptyState
            icon={Fingerprint}
            title={`No investigation matches “${id}”`}
            description="It may have been removed, or the link may be incorrect. Demonstration data is stored in this browser only."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link to="/investigations" className="btn btn-outline btn-sm">
                  Browse investigations
                </Link>
                <Link to="/investigate" className="btn btn-primary btn-sm">
                  New investigation
                </Link>
              </div>
            }
          />
        </div>
      </div>
    )
  }

  const isFiltered = query.trim().length > 0 || platform !== 'all' || statusFilter !== 'all'
  const showSynthetic = settings.showSyntheticBadges

  const handleExport = () => {
    downloadInvestigationJson(investigation)
    pushToast({
      title: 'JSON report exported',
      description: `${investigation.id}-report.json`,
      variant: 'success',
    })
  }

  return (
    <div className="space-y-5">
      <Link
        to="/investigations"
        className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 transition-colors hover:text-cyan-200"
      >
        <ArrowLeft className="h-3 w-3" aria-hidden />
        All investigations
      </Link>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-slate-500">
              {investigation.id}
            </span>
            <InvestigationStatusBadge status={investigation.status} />
            <DemoBadge />
            <CopyButton
              value={investigation.id}
              label="Copy investigation ID"
              successMessage="Investigation ID copied"
              className="h-6 w-6"
            />
          </div>
          <h1 className="mt-2 break-all font-mono text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl">
            {investigation.identifier.value}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
            <span>{identifierTypeLabel(investigation.identifier.type)}</span>
            <span className="text-slate-700">·</span>
            <span className="capitalize">{investigation.depth} depth</span>
            <span className="text-slate-700">·</span>
            <span>{formatDateTime(investigation.createdAt)}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={handleExport} className="btn btn-outline btn-sm">
            <Download className="h-3.5 w-3.5" aria-hidden />
            Export JSON
          </button>
          <Link to={`/reports/${investigation.id}`} className="btn btn-primary btn-sm">
            <FileText className="h-3.5 w-3.5" aria-hidden />
            Open report
          </Link>
        </div>
      </div>

      <div className="panel grid grid-cols-2 divide-line-soft/60 sm:grid-cols-3 sm:divide-x lg:grid-cols-6">
        {[
          { label: 'Started', value: formatDateTime(investigation.createdAt) },
          { label: 'Duration', value: formatDuration(investigation.durationMs) },
          { label: 'Operator', value: investigation.operator },
          {
            label: 'Connectors',
            value: `${investigation.connectorsQueried} queried${
              investigation.connectorsFailed > 0 ? ` · ${investigation.connectorsFailed} failed` : ''
            }`,
          },
          { label: 'Identifier type', value: identifierTypeLabel(investigation.identifier.type) },
          { label: 'Depth', value: investigation.depth },
        ].map((item) => (
          <div key={item.label} className="border-b border-line-soft/60 px-4 py-3 last:border-b-0 sm:border-b-0">
            <p className="label-xs">{item.label}</p>
            <p className="mt-1 truncate text-[10px] capitalize text-slate-300" title={item.value}>
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {investigation.status === 'failed' ? (
        <div className="panel border-danger/25 p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-danger/25 bg-danger/10 text-danger">
                <TriangleAlert className="h-4 w-4" aria-hidden />
              </span>
              <div>
                <h2 className="text-sm font-semibold text-rose-200">Investigation failed</h2>
                <p className="mt-1 max-w-xl text-[11px] leading-relaxed text-slate-400">
                  {investigation.summary ??
                    'All connectors failed before any profiles could be retrieved. No data was retained.'}
                </p>
                <p className="mt-2 font-mono text-[9px] text-slate-600">
                  {investigation.connectorsFailed} of {investigation.connectorsQueried} connectors
                  failed · {formatDuration(investigation.durationMs)}
                </p>
              </div>
            </div>
            <Link to="/investigate" className="btn btn-outline btn-sm shrink-0">
              <Radar className="h-3.5 w-3.5" aria-hidden />
              Run again
            </Link>
          </div>
        </div>
      ) : (
        <>
          {investigation.status === 'partial' ? (
            <WarningNote>
              Partial results — {investigation.connectorsFailed} of {investigation.connectorsQueried}{' '}
              connectors did not complete. Profiles below reflect successful responses only; review
              coverage before drawing conclusions.
            </WarningNote>
          ) : null}

          <DemoNotice />
          <ResultsSummary investigation={investigation} />

          <div className="panel flex items-start gap-3 p-4">
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md border border-accent/20 bg-accent/10 text-accent">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
            </span>
            <div>
              <p className="label-xs">Analyst summary</p>
              <p className="mt-1 text-[12px] leading-relaxed text-slate-300">
                {investigation.summary ??
                  'No summary is available for this investigation. Review the individual records below.'}
              </p>
            </div>
          </div>

          <div className="panel overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-4 py-4 sm:px-5">
              <div>
                <h2 className="text-[13px] font-semibold text-slate-100">Discovered profiles</h2>
                <p className="mt-1 text-[11px] text-slate-500">
                  {filtered.length} of {stats.total} records · sorted by{' '}
                  {sort === 'confidence' ? 'confidence' : sort === 'platform' ? 'platform' : 'last checked'}
                </p>
              </div>
              <span className="flex items-center gap-1.5 rounded-md border border-line bg-ink-900/50 px-2 py-1 text-[9px] text-slate-500">
                <ShieldCheck className="h-3 w-3 text-accent/70" aria-hidden />
                Public sources only
              </span>
            </div>

            <ResultsFilters
              query={query}
              onQueryChange={setQuery}
              platform={platform}
              onPlatformChange={setPlatform}
              status={statusFilter}
              onStatusChange={setStatusFilter}
              sort={sort}
              onSortChange={setSort}
              counts={counts}
              onReset={() => {
                setQuery('')
                setPlatform('all')
                setStatusFilter('all')
              }}
              isFiltered={isFiltered}
            />

            {filtered.length === 0 ? (
              <EmptyState
                title={stats.total === 0 ? 'No public profiles discovered' : 'No records match these filters'}
                description={
                  stats.total === 0
                    ? 'The connectors returned no public profiles for this identifier. Try a different identifier type or verify the input.'
                    : 'Adjust the platform, match status or search term to review the remaining records.'
                }
                action={
                  isFiltered ? (
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => {
                        setQuery('')
                        setPlatform('all')
                        setStatusFilter('all')
                      }}
                    >
                      Clear filters
                    </button>
                  ) : (
                    <Link to="/investigate" className="btn btn-primary btn-sm">
                      Run a new investigation
                    </Link>
                  )
                }
              />
            ) : (
              <ResultsTable results={filtered} showSynthetic={showSynthetic} />
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line-soft px-5 py-2.5">
              <span className="text-[9px] text-slate-600">
                Matching usernames do not establish a common identity.
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-slate-600">
                Synthetic records
              </span>
            </div>
          </div>

          {investigation.results.length > 0 ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <AttributionPanel results={investigation.results} />
              <MethodologyPanel />
            </div>
          ) : null}
        </>
      )}
    </div>
  )
}
