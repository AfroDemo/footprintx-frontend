import { Link } from 'react-router-dom'
import { Clock, Eye, Lock, Settings2, ShieldCheck, SlidersHorizontal } from 'lucide-react'
import { CONNECTORS } from '@/data/connectors'
import { CONNECTOR_CATEGORY_LABELS } from '@/data/platforms'
import { useSettings } from '@/context/settings-context'
import { BrandIcon } from '@/components/common/BrandIcon'
import { cn } from '@/utils/cn'

export function CollectionPlan() {
  const { settings } = useSettings()
  const defaultConnectors = settings.defaultSelectedConnectors.filter((id) =>
    settings.enabledConnectors.includes(id),
  )
  const connectors = CONNECTORS.filter((connector) => defaultConnectors.includes(connector.id))
  const retentionLabel = settings.retentionDays === 0 ? 'Indefinite' : `${settings.retentionDays} days`

  const safeguards = [
    { icon: Eye, label: 'Public, documented endpoints only' },
    { icon: Lock, label: 'No private, leaked or gated data' },
    { icon: ShieldCheck, label: 'Authorisation declaration required' },
    { icon: SlidersHorizontal, label: 'Rate limits and robots policy respected' },
    { icon: Clock, label: `Workspace retention: ${retentionLabel}` },
  ]

  return (
    <div className="space-y-4">
      <div className="panel overflow-hidden">
        <div className="flex items-center justify-between border-b border-line-soft px-5 py-4">
          <div>
            <h2 className="text-[13px] font-semibold text-slate-100">Collection plan</h2>
            <p className="mt-1 text-[11px] text-slate-500">
              {connectors.length} default connector{connectors.length === 1 ? '' : 's'}
            </p>
          </div>
          <Link
            to="/settings"
            className="icon-btn -mr-1.5"
            aria-label="Configure connectors"
            title="Configure connectors"
          >
            <Settings2 className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-line-soft/60">
          {connectors.map((connector) => (
            <div
              key={connector.id}
              className={cn('flex items-center gap-3 px-5 py-2.5', !connector.enabled && 'opacity-45')}
            >
              <BrandIcon platform={connector.platform} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11px] font-medium text-slate-300">{connector.name}</p>
                <p className="text-[9px] text-slate-600">
                  {CONNECTOR_CATEGORY_LABELS[connector.category]}
                </p>
              </div>
              <span
                className={cn(
                  'rounded border px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em]',
                  connector.enabled
                    ? 'border-verified/20 bg-verified/[0.07] text-emerald-300/80'
                    : 'border-line bg-ink-800 text-slate-500',
                )}
              >
                {connector.enabled ? 'Active' : 'Off'}
              </span>
            </div>
          ))}
        </div>

        <div className="border-t border-line-soft px-5 py-3">
          <p className="text-[10px] leading-relaxed text-slate-500">
            Connector calls are simulated in this checkpoint. Production execution will use the
            documented public APIs listed in settings.
          </p>
        </div>
      </div>

      <div className="panel p-5">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden />
          <h2 className="text-[13px] font-semibold text-slate-100">Scope &amp; safeguards</h2>
        </div>
        <ul className="mt-3 space-y-2.5">
          {safeguards.map((item) => {
            const Icon = item.icon
            return (
              <li key={item.label} className="flex items-start gap-2.5">
                <Icon className="mt-0.5 h-3 w-3 shrink-0 text-slate-500" aria-hidden />
                <span className="text-[10px] leading-relaxed text-slate-400">{item.label}</span>
              </li>
            )
          })}
        </ul>
        <p className="mt-4 border-t border-line-soft pt-3 text-[9px] leading-relaxed text-slate-600">
          Only investigate identifiers you are authorised to assess. FootprintX does not support
          authentication bypass, private account access, credential harvesting or account
          enumeration.
        </p>
      </div>
    </div>
  )
}
