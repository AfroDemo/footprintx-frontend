import { Link } from 'react-router-dom'
import { ArrowUpRight, Settings2 } from 'lucide-react'
import { listConnectors } from '@/services/investigationService'
import { BrandIcon } from '@/components/common/BrandIcon'
import { cn } from '@/utils/cn'
import { useEffect, useState } from 'react'

interface ConnectorRow {
  id: string
  name: string
  platform: string
  category: string
  description: string
  status: string
  enabled: boolean
  latencyMs: number | null
  rateLimit: string | null
  auth: string
  docsUrl: string | null
}

const STATUS_STYLES: Record<string, { dot: string; label: string; text: string }> = {
  operational: { dot: 'bg-verified', label: 'Operational', text: 'text-emerald-300/90' },
  degraded: { dot: 'bg-possible', label: 'Limited availability', text: 'text-amber-300/90' },
  offline: { dot: 'bg-danger', label: 'Unavailable', text: 'text-rose-300/90' },
}

export function ConnectorHealth() {
  const [connectors, setConnectors] = useState<ConnectorRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await listConnectors()
        if (!cancelled) setConnectors(data)
      } catch {
        if (!cancelled) setConnectors([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  if (loading) {
    return (
      <div className="panel p-8 text-center">
        <p className="text-[11px] text-slate-500">Loading connector status…</p>
      </div>
    )
  }

  const online = connectors.filter((c) => c.status === 'operational').length
  const degraded = connectors.filter((c) => c.status === 'degraded').length

  return (
    <div className="panel flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line-soft px-5 py-4">
        <div>
          <h2 className="text-[13px] font-semibold text-slate-100">Source coverage</h2>
          <p className="mt-1 text-[11px] text-slate-500">
            {online} operational{degraded > 0 ? ` · ${degraded} limited availability` : ''} · {connectors.length} public endpoints
          </p>
        </div>
        <Link
          to="/settings"
          className="icon-btn -mr-1.5"
          aria-label="Manage discovery connectors"
          title="Manage connectors"
        >
          <Settings2 className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex-1 divide-y divide-line-soft/60">
        {connectors.map((connector) => {
          const styles = STATUS_STYLES[connector.status] || STATUS_STYLES.offline
          return (
            <div key={connector.id} className="flex items-center gap-3 px-5 py-[9px]">
              <BrandIcon platform={connector.platform as any} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium text-slate-300">{connector.name}</p>
              </div>
              <span className="hidden font-mono text-[9px] tabular-nums text-slate-600 sm:block">
                {connector.latencyMs ? `${connector.latencyMs} ms` : '—'}
              </span>
              <span className="flex w-[74px] items-center justify-end gap-1.5">
                <span className={cn('h-1.5 w-1.5 rounded-full', styles.dot)} aria-hidden />
                <span className={cn('text-[10px] font-medium', styles.text)}>{styles.label}</span>
              </span>
            </div>
          )
        })}
      </div>

      <div className="border-t border-line-soft px-5 py-3">
        <Link
          to="/settings"
          className="flex items-center justify-between text-[10px] text-slate-500 transition-colors hover:text-cyan-200"
        >
          <span>Connector configuration &amp; rate limits</span>
          <ArrowUpRight className="h-3 w-3" aria-hidden />
        </Link>
      </div>
    </div>
  )
}
