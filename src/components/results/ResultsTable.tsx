import { ExternalLink } from 'lucide-react'
import type { DiscoveryResult } from '@/types'
import { PLATFORMS } from '@/data/platforms'
import { BrandIcon } from '@/components/common/BrandIcon'
import { ConfidenceBar } from '@/components/common/ConfidenceBar'
import {
  DiscoveryStatusBadge,
  IdentityConfidenceBadge,
  SourceVerificationBadge,
} from '@/components/common/Badge'
import { formatDateTime, formatRelativeTime } from '@/utils/format'
import { cn } from '@/utils/cn'

interface ResultsTableProps {
  results: DiscoveryResult[]
}

function SourceLink({ result }: { result: DiscoveryResult }) {
  return (
    <a
      href={result.sourceUrl}
      target="_blank"
      rel="noreferrer noopener"
      className="inline-flex max-w-full items-center gap-1 text-[10px] text-slate-400 transition-colors hover:text-cyan-200"
      title={`${result.source} — ${result.sourceUrl}`}
    >
      <span className="truncate">{result.source}</span>
      <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-60" aria-hidden />
    </a>
  )
}

export function ResultsTable({ results }: ResultsTableProps) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="data-table min-w-[720px]">
          <thead>
            <tr>
              <th scope="col">Platform</th>
              <th scope="col">Profile</th>
              <th scope="col">Discovery</th>
              <th scope="col">Source verified</th>
              <th scope="col">Identity confidence</th>
              <th scope="col">Confidence</th>
              <th scope="col">Discovery source</th>
              <th scope="col">Last checked</th>
              <th scope="col" className="w-10">
                <span className="sr-only">Open profile</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {results.map((result) => {
              const platform = PLATFORMS[result.platform]
              return (
                <tr key={result.id}>
                  <td className="whitespace-nowrap">
                    <div className="flex items-center gap-2.5">
                      <BrandIcon platform={result.platform} size="sm" />
                      <div>
                        <p className="text-[11px] font-medium text-slate-200">{platform.name}</p>
                        <p className="text-[9px] text-slate-600">{platform.kind}</p>
                      </div>
                    </div>
                  </td>
                  <td className="max-w-[280px]">
                    <div className="flex items-center gap-2">
                      {result.profileUrl ? (
                        <a
                          href={result.profileUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="link truncate font-mono text-[11px]"
                          title={result.profileUrl}
                        >
                          {result.username ?? 'Public profile'}
                        </a>
                      ) : (
                        <span className="font-mono text-[11px] text-slate-500">No handle retained</span>
                      )}
                    </div>
                    {result.note ? (
                      <p className="mt-0.5 truncate text-[9px] leading-relaxed text-slate-600" title={result.note}>
                        {result.note}
                      </p>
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
                  <td>
                    <ConfidenceBar score={result.confidence} />
                  </td>
                  <td className="max-w-[180px]">
                    <SourceLink result={result} />
                  </td>
                  <td className="whitespace-nowrap">
                    <span
                      className="text-[10px] text-slate-500"
                      title={formatDateTime(result.lastChecked)}
                    >
                      {formatRelativeTime(result.lastChecked)}
                    </span>
                  </td>
                  <td>
                    {result.profileUrl ? (
                      <a
                        href={result.profileUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="icon-btn h-7 w-7"
                        aria-label={`Open ${result.username ?? platform.name} profile in a new tab`}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : null}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-line-soft/70 md:hidden">
        {results.map((result) => {
          const platform = PLATFORMS[result.platform]
          return (
            <article key={result.id} className="p-4">
              <div className="flex items-center gap-2.5">
                <BrandIcon platform={result.platform} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-slate-200">{platform.name}</p>
                  <p className="text-[9px] text-slate-600">{platform.kind}</p>
                </div>
                <DiscoveryStatusBadge status={result.discoveryStatus} />
              </div>

              <div className="mt-3 rounded-lg border border-line-soft bg-ink-900/40 p-3">
                <div className="flex items-center justify-between gap-2">
                  {result.profileUrl ? (
                    <a
                      href={result.profileUrl}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="link truncate font-mono text-[12px]"
                    >
                      {result.username ?? 'Public profile'}
                    </a>
                  ) : (
                    <span className="font-mono text-[12px] text-slate-500">No handle retained</span>
                  )}
                  {result.profileUrl ? (
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden />
                  ) : null}
                </div>

                {result.note ? (
                  <p className="mt-1.5 text-[10px] leading-relaxed text-slate-600">{result.note}</p>
                ) : null}

                <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line-soft/70 pt-3">
                  <div>
                    <p className="label-xs">Discovery</p>
                    <DiscoveryStatusBadge status={result.discoveryStatus} className="mt-1.5" />
                  </div>
                  <div>
                    <p className="label-xs">Source verified</p>
                    <SourceVerificationBadge status={result.sourceVerificationStatus} className="mt-1.5" />
                  </div>
                  <div>
                    <p className="label-xs">Identity confidence</p>
                    <IdentityConfidenceBadge confidence={result.identityConfidence} className="mt-1.5" />
                  </div>
                  <div>
                    <p className="label-xs">Confidence score</p>
                    <ConfidenceBar score={result.confidence} className="mt-1.5" />
                  </div>
                  <div>
                    <p className="label-xs">Source</p>
                    <div className="mt-1.5">
                      <SourceLink result={result} />
                    </div>
                  </div>
                  <div>
                    <p className="label-xs">Last checked</p>
                    <p
                      className={cn('mt-1 text-[10px] text-slate-400')}
                      title={formatDateTime(result.lastChecked)}
                    >
                      {formatRelativeTime(result.lastChecked)}
                    </p>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {results.length === 0 && (
        <div className="p-8 text-center">
          <p className="text-[11px] text-slate-500">No profiles were discovered for this identifier.</p>
        </div>
      )}
    </>
  )
}
