import { ExternalLink, Link2 } from 'lucide-react'
import type { DiscoveryResult, PlatformKey } from '@/types'
import { PLATFORMS } from '@/data/platforms'
import { BrandIcon } from '@/components/common/BrandIcon'
import { formatRelativeTime } from '@/utils/format'

export function AttributionPanel({ results }: { results: DiscoveryResult[] }) {
  const sources = new Map<
    PlatformKey,
    { platform: PlatformKey; source: string; sourceUrl: string; count: number; lastChecked: string }
  >()

  for (const result of results) {
    const existing = sources.get(result.platform)
    if (existing) {
      existing.count += 1
    } else {
      sources.set(result.platform, {
        platform: result.platform,
        source: result.source,
        sourceUrl: result.sourceUrl,
        count: 1,
        lastChecked: result.lastChecked,
      })
    }
  }

  const foundCount = results.filter((result) => result.discoveryStatus === 'found').length

  return (
    <div className="panel overflow-hidden">
      <div className="flex items-center gap-2 border-b border-line-soft px-5 py-4">
        <Link2 className="h-3.5 w-3.5 text-accent" aria-hidden />
        <div>
          <h2 className="text-[13px] font-semibold text-slate-100">Source attribution</h2>
          <p className="mt-0.5 text-[10px] text-slate-500">
            {sources.size} connector{sources.size === 1 ? '' : 's'} executed · {foundCount} profile{foundCount === 1 ? '' : 's'} discovered
          </p>
        </div>
      </div>

      <div className="divide-y divide-line-soft/60">
        {[...sources.values()].map((source) => (
          <div key={source.platform} className="flex items-center gap-3 px-5 py-2.5">
            <BrandIcon platform={source.platform} size="sm" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-medium text-slate-300">{source.source}</p>
              <p className="text-[9px] text-slate-600">
                {source.count} {source.count === 1 ? 'record' : 'records'} · checked{' '}
                {formatRelativeTime(source.lastChecked)}
              </p>
            </div>
            <a
              href={source.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="icon-btn h-7 w-7"
              aria-label={`Open ${source.source} documentation`}
              title={PLATFORMS[source.platform].name}
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        ))}
      </div>

      <p className="border-t border-line-soft px-5 py-3 text-[9px] leading-relaxed text-slate-600">
        Source links are attribution references for the documented public APIs queried by the
        backend. Each result identifies its source, discovery method, and verification status.
      </p>
    </div>
  )
}
