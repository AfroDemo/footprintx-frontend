import { Link } from 'react-router-dom'
import { ArrowUpRight, Settings2 } from 'lucide-react'
import { CONNECTORS } from '@/data/connectors'
import { useSettings } from '@/context/settings-context'
import { BrandIcon } from '@/components/common/BrandIcon'
import { cn } from '@/utils/cn'
import type { ConnectorStatus } from '@/types'

const STATUS_STYLES: Record<ConnectorStatus | 'disabled', { dot: string; label: string; text: string }> = {
  operational: { dot: 'bg-verified', label: 'Online', text: 'text-emerald-300/90' },
  degraded: { dot: 'bg-possible', label: 'Degraded', text: 'text-amber-300/90' },
  offline: { dot: 'bg-danger', label: 'Offline', text: 'text-rose-300/90' },
  disabled: { dot: 'bg-slate-600', label: 'Disabled', text: 'text-slate-500' },
}

export function ConnectorHealth() {
  const { settings } = useSettings()

  const connectors = CONNECTORS.map((connector) => ({
    ...connector,
    enabled: settings.connectorOverrides[connector.id] ?? connector.enabled,
  }))

  const online = connectors.filter(
    (connector) => connector.enabled && connector.status === 'operational',
  ).length
  const degraded = connectors.filter(
    (connector) => connector.enabled && connector.status === 'degraded',
  ).length

  return (
    <div className="panel flex flex-col overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-line-soft px-5 py-4">
        <div>
          <h2 className="text-[13px] font-semibold text-slate-100">Source coverage</h2>
          <p className="mt-1 text-[11px] text-slate-500">
            {online} online{degraded > 0 ? ` · ${degraded} degraded` : ''} · read-only public endpoints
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
          const state = connector.enabled ? connector.status : 'disabled'
          const styles = STATUS_STYLES[state]
          return (
            <div key={connector.id} className="flex items-center gap-3 px-5 py-[9px]">
              <BrandIcon platform={connector.platform} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium text-slate-300">{connector.name}</p>
              </div>
              <span className="hidden font-mono text-[9px] tabular-nums text-slate-600 sm:block">
                {connector.enabled ? `${connector.latencyMs} ms` : '—'}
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
