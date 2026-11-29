import { useMemo } from 'react'
import { ExternalLink } from 'lucide-react'
import type { Investigation, PlatformKey } from '@/types'
import { PLATFORMS } from '@/data/platforms'
import { BrandIcon } from '@/components/common/BrandIcon'
import {
  DiscoveryStatusBadge,
  IdentityConfidenceBadge,
  SourceVerificationBadge,
} from '@/components/common/Badge'
import { LogoMark } from '@/components/layout/Logo'
import { DEMO_DISCLAIMER } from '@/services/export'
import { getInvestigationStats } from '@/utils/stats'
import { reportIdFor } from '@/utils/report'
import {
  formatDateTime,
  formatDuration,
  identifierTypeLabel,
} from '@/utils/format'

export function PrintableReport({
  investigation,
  generatedAt,
}: {
  investigation: Investigation
  generatedAt: string
}) {
  const stats = getInvestigationStats(investigation)

  const sources = useMemo(() => {
    const map = new Map<PlatformKey, { platform: PlatformKey; source: string; count: number }>()
    for (const result of investigation.results ?? []) {
      const existing = map.get(result.platform)
      if (existing) existing.count += 1
      else map.set(result.platform, { platform: result.platform, source: result.source, count: 1 })
    }
    return [...map.values()]
  }, [investigation.results ?? []])

  return (
    <article className="print-sheet panel overflow-hidden">
      <header className="border-b border-line px-6 py-6 sm:px-8">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-start gap-3">
            <LogoMark className="h-10 w-10" />
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] text-slate-100">
                FOOTPRINT<span className="text-accent">X</span>
              </p>
              <h1 className="mt-1 text-lg font-semibold tracking-tight text-slate-50">
                Investigation report
              </h1>
              <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                {reportIdFor(investigation)} · schema v1.0
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right">
            <p className="mt-2 text-[9px] text-slate-500">
              Generated {formatDateTime(generatedAt)}
            </p>
          </div>
        </div>
      </header>

      <div className="space-y-7 px-6 py-6 sm:px-8">
        <section>
          <h2 className="label-xs">Investigation metadata</h2>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3 lg:grid-cols-4">
            {[
              { label: 'Investigation ID', value: investigation.id },
              { label: 'Report ID', value: reportIdFor(investigation) },
              { label: 'Identifier', value: investigation.identifier.value },
              { label: 'Identifier type', value: identifierTypeLabel(investigation.identifier.type) },
              { label: 'Status', value: investigation.status },
              { label: 'Depth', value: investigation.depth },
              { label: 'Started', value: formatDateTime(investigation.createdAt) },
              {
                label: 'Completed',
                value: investigation.completedAt
                  ? formatDateTime(investigation.completedAt)
                  : 'Not completed',
              },
              { label: 'Duration', value: formatDuration(investigation.durationMs ?? 0) },
              { label: 'Operator', value: investigation.operator },
              {
                label: 'Connectors',
                value: `${investigation.connectorsQueried} queried · ${investigation.connectorsFailed} errored`,
              },
              { label: 'Generated', value: formatDateTime(generatedAt) },
            ].map((item) => (
              <div key={item.label}>
                <dt className="text-[9px] uppercase tracking-[0.1em] text-slate-600">{item.label}</dt>
                <dd className="mt-0.5 break-all font-mono text-[10px] capitalize text-slate-300">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <h2 className="label-xs">Executive summary</h2>
          <p className="mt-2 max-w-3xl text-[11px] leading-relaxed text-slate-300">
            {investigation.summary ??
              'No analyst summary was recorded for this investigation. Review the individual records and source attribution below.'}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[
              { label: 'Profiles discovered', value: stats.found },
              { label: 'Not found', value: stats.notFound },
              { label: 'Errors', value: stats.error },
              { label: 'Mean confidence', value: stats.averageConfidence === null ? 'N/A' : `${stats.averageConfidence}%` },
            ].map((item) => (
              <div key={item.label} className="rounded-lg border border-line bg-ink-900/40 px-3 py-2.5">
                <p className="text-[8px] uppercase tracking-[0.1em] text-slate-600">{item.label}</p>
                <p className="mt-1 text-base font-semibold tabular-nums text-slate-100">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between">
            <h2 className="label-xs">Discovery results</h2>
            <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">
              {(investigation.results ?? []).length} connector outcome{(investigation.results ?? []).length === 1 ? '' : 's'} ·
              {stats.found} profile{stats.found === 1 ? '' : 's'} discovered
            </span>
          </div>

          {(investigation.results ?? []).length === 0 ? (
            <p className="mt-3 rounded-lg border border-line bg-ink-900/40 px-4 py-6 text-center text-[11px] text-slate-500">
              No public profiles were retained for this investigation.
            </p>
          ) : (
            <div className="mt-3 overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Platform</th>
                    <th scope="col">Profile</th>
                    <th scope="col">Discovery</th>
                    <th scope="col">Source verified</th>
                    <th scope="col">Identity confidence</th>
                    <th scope="col">Confidence</th>
                    <th scope="col">Source</th>
                    <th scope="col">Checked</th>
                  </tr>
                </thead>
                <tbody>
                  {investigation.results?.map((result) => (
                    <tr key={result.id}>
                      <td className="whitespace-nowrap">
                        <span className="flex items-center gap-2">
                          <BrandIcon platform={result.platform} size="sm" />
                          <span className="text-[10px] font-medium text-slate-200">
                            {PLATFORMS[result.platform].name}
                          </span>
                        </span>
                      </td>
                      <td className="max-w-[240px]">
                        <p className="truncate font-mono text-[10px] text-slate-200">
                          {result.username ?? 'No handle retained'}
                        </p>
                        {result.profileUrl ? (
                          <a
                            href={result.profileUrl}
                            target="_blank"
                            rel="noreferrer noopener"
                            className="link block break-all text-[9px]"
                          >
                            {result.profileUrl}
                          </a>
                        ) : null}
                      </td>
                      <td>
                        <DiscoveryStatusBadge status={result.discoveryStatus} />
                      </td>
                      <td className="whitespace-nowrap">
                        <SourceVerificationBadge status={result.sourceVerificationStatus} />
                      </td>
                      <td className="whitespace-nowrap">
                        <IdentityConfidenceBadge confidence={result.identityConfidence} />
                      </td>
                      <td className="whitespace-nowrap font-mono text-[10px] text-slate-300">
                        {result.confidence}%
                      </td>
                      <td className="max-w-[160px]">
                        <a
                          href={result.sourceUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="link inline-flex items-center gap-1 text-[9px]"
                        >
                          <span className="truncate">{result.source}</span>
                          <ExternalLink className="h-2.5 w-2.5 shrink-0" aria-hidden />
                        </a>
                      </td>
                      <td className="whitespace-nowrap text-[9px] text-slate-500">
                        {formatDateTime(result.lastChecked)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="grid gap-6 sm:grid-cols-2">
          <div>
            <h2 className="label-xs">Methodology</h2>
            <ul className="mt-2.5 space-y-2 text-[10px] leading-relaxed text-slate-400">
              <li>
                The identifier was normalised and validated before collection.
              </li>
              <li>
                Enabled connectors queried documented, publicly accessible endpoints only. No
                authentication bypass or private dataset access was performed.
              </li>
              <li>
                Returned records were normalised by platform, handle and source, then scored using
                response metadata and handle similarity.
              </li>
              <li>
                Confidence is a heuristic indicator. It is not proof that two accounts share an
                owner. Source verification confirms profile existence only.
              </li>
            </ul>
          </div>

          <div>
            <h2 className="label-xs">Source attribution</h2>
            {sources.length === 0 ? (
              <p className="mt-2.5 text-[10px] text-slate-500">No sources returned records.</p>
            ) : (
              <ul className="mt-2.5 space-y-2">
                {sources.map((source) => (
                  <li key={source.platform} className="flex items-center gap-2">
                    <BrandIcon platform={source.platform} size="sm" />
                    <span className="min-w-0 flex-1 truncate text-[10px] text-slate-300">
                      {source.source}
                    </span>
                    <span className="font-mono text-[9px] text-slate-600">
                      {source.count} {source.count === 1 ? 'record' : 'records'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-[9px] leading-relaxed text-slate-600">
              Source links are attribution references for the documented public APIs queried by
              the backend. Each result identifies its source, discovery method, and verification
              status.
            </p>
          </div>
        </section>

        <section className="rounded-lg border border-amber-400/20 bg-amber-400/[0.035] px-4 py-3.5">
          <h2 className="text-[9px] font-semibold uppercase tracking-[0.12em] text-amber-200/90">
            Limitations &amp; responsible use
          </h2>
          <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400">{DEMO_DISCLAIMER}</p>
          <p className="mt-2 text-[10px] leading-relaxed text-slate-500">
            Findings must be independently corroborated through authorised, lawful channels. Do not
            use this report for harassment, stalking, doxxing, employment screening or any decision
            affecting an individual without a lawful basis and human review.
          </p>
        </section>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-6 py-3.5 sm:px-8">
        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">
          FootprintX v0.1.0 · {reportIdFor(investigation)} · Real API data
        </span>
        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-slate-600">
          Page 1 of 1
        </span>
      </footer>
    </article>
  )
}
