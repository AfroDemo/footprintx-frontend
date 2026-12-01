import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Clock,
  Database,
  ExternalLink,
  Eye,
  FileJson,
  Gauge,
  Info,
  KeyRound,
  Lock,
  RotateCcw,
  Server,
  Settings2,
  SlidersHorizontal,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react'
import type { ConnectorCategory, Connector, InvestigationDepth } from '@/types'
import { listConnectors } from '@/services/investigationService'
import { CONNECTOR_CATEGORY_LABELS } from '@/data/platforms'
import { CONNECTORS } from '@/data/connectors'
import { useSettings } from '@/context/settings-context'
import { useToast } from '@/context/toast-context'
import { PageHeader } from '@/components/layout/PageHeader'
import { BrandIcon } from '@/components/common/BrandIcon'
import { Toggle } from '@/components/common/Toggle'
import { cn } from '@/utils/cn'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

type CategoryFilter = 'all' | ConnectorCategory

const CATEGORY_OPTIONS: CategoryFilter[] = [
  'all',
  'developer',
  'social',
  'forum',
  'identity',
  'email',
]

const RETENTION_OPTIONS = [
  { value: 30, label: '30 days' },
  { value: 90, label: '90 days' },
  { value: 180, label: '180 days' },
  { value: 365, label: '1 year' },
  { value: 0, label: 'Indefinite (manual review)' },
]

const DEPTH_OPTIONS: Array<{ value: InvestigationDepth; label: string }> = [
  { value: 'quick', label: 'Quick — 3 sources' },
  { value: 'standard', label: 'Standard — 5 sources' },
  { value: 'deep', label: 'Deep — 7 sources' },
]

const STATUS_STYLES = {
  operational: { dot: 'bg-verified', label: 'Operational', text: 'text-emerald-300' },
  degraded: { dot: 'bg-possible', label: 'Limited availability', text: 'text-amber-300' },
  offline: { dot: 'bg-danger', label: 'Unavailable', text: 'text-rose-300' },
} as const

export function SettingsPage() {
  useDocumentTitle('Settings')
  const { hash } = useLocation()
  const { settings, updateSettings, toggleConnector, resetSettings } = useSettings()
  const { pushToast } = useToast()

  const [category, setCategory] = useState<CategoryFilter>('all')
  const [confirmPreferencesReset, setConfirmPreferencesReset] = useState(false)
  const [connectors, setConnectors] = useState<Connector[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (hash === '#about') {
      document.getElementById('about')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [hash])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await listConnectors()
        if (!cancelled) {
          setConnectors(data as unknown as Connector[])
        }
      } catch {
        if (!cancelled) setConnectors([])
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  const enabledConnectors = connectors.map((connector) => ({
    ...connector,
    enabled: settings.connectorOverrides[connector.id] ?? connector.enabled,
  }))
  const enabledCount = enabledConnectors.filter((connector) => connector.enabled).length
  const filteredConnectors =
    category === 'all' ? enabledConnectors : enabledConnectors.filter((connector) => connector.category === category)

  const handleToggleConnector = (id: string, name: string, enabled: boolean) => {
    toggleConnector(id, enabled)
    pushToast({
      title: enabled ? 'Connector enabled' : 'Connector disabled',
      description: `${name} will ${enabled ? 'be included in' : 'be excluded from'} new investigations.`,
      variant: 'info',
    })
  }

  const handlePreferencesReset = () => {
    resetSettings()
    setConfirmPreferencesReset(false)
    pushToast({
      title: 'Preferences reset',
      description: 'Connector, retention and display settings were restored to defaults.',
      variant: 'info',
    })
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Workspace configuration"
        title="Settings"
        description="Manage discovery connectors, retention preferences and application information for this demonstration workspace."
        actions={
          <span className="inline-flex items-center gap-1.5 rounded-md border border-line bg-ink-850/60 px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.1em] text-slate-500">
            <ShieldCheck className="h-3 w-3 text-accent/70" aria-hidden />
            Local demo build
          </span>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <div className="panel overflow-hidden xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-soft px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <Settings2 className="h-3.5 w-3.5 text-accent" aria-hidden />
                <h2 className="text-[13px] font-semibold text-slate-100">Discovery connectors</h2>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                {enabledCount} of {enabledConnectors.length} enabled · public, read-only endpoints
              </p>
            </div>
            <span className="rounded-md border border-line bg-ink-900/60 px-2 py-1 font-mono text-[9px] text-slate-500">
              {enabledCount}/{enabledConnectors.length} active
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5 border-b border-line-soft px-5 py-2.5">
            {CATEGORY_OPTIONS.map((entry) => (
              <button
                key={entry}
                type="button"
                onClick={() => setCategory(entry)}
                className={cn('chip', category === entry && 'chip-active')}
                aria-pressed={category === entry}
              >
                {entry === 'all' ? 'All categories' : CONNECTOR_CATEGORY_LABELS[entry]}
              </button>
            ))}
          </div>

          <div className="divide-y divide-line-soft/60">
            {loading ? (
              <div className="px-5 py-4">
                <p className="text-[11px] text-slate-500">Loading connector status…</p>
              </div>
            ) : (
              filteredConnectors.map((connector) => {
              const status = STATUS_STYLES[connector.status]
              return (
                <div
                  key={connector.id}
                  className={cn(
                    'flex flex-col gap-3 px-5 py-4 transition-opacity sm:flex-row sm:items-center',
                    !connector.enabled && 'opacity-60',
                  )}
                >
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <BrandIcon platform={connector.platform} size="md" className="mt-0.5" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[12px] font-semibold text-slate-200">{connector.name}</p>
                        <span className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              'h-1.5 w-1.5 rounded-full',
                              connector.enabled ? status.dot : 'bg-slate-600',
                            )}
                            aria-hidden
                          />
                          <span
                            className={cn(
                              'text-[9px] font-medium',
                              connector.enabled ? status.text : 'text-slate-500',
                            )}
                          >
                            {connector.enabled ? status.label : 'Disabled'}
                          </span>
                        </span>
                      </div>
                      <p className="mt-1 max-w-xl text-[10px] leading-relaxed text-slate-500">
                        {connector.description}
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[9px] text-slate-600">
                        <span className="flex items-center gap-1">
                          <Gauge className="h-2.5 w-2.5" aria-hidden />
                          {connector.latencyMs} ms
                        </span>
                        <span className="flex items-center gap-1">
                          <KeyRound className="h-2.5 w-2.5" aria-hidden />
                          {connector.auth === 'public' ? 'Public API' : 'API key'}
                        </span>
                        <span>{connector.rateLimit}</span>
                        <a
                          href={connector.docsUrl}
                          target="_blank"
                          rel="noreferrer noopener"
                          className="inline-flex items-center gap-1 text-slate-500 transition-colors hover:text-cyan-200"
                        >
                          API docs
                          <ExternalLink className="h-2.5 w-2.5" aria-hidden />
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-3 border-t border-line-soft/60 pt-2.5 sm:justify-end sm:border-0 sm:pt-0">
                    <span className="text-[10px] text-slate-500 sm:hidden">
                      {connector.enabled ? 'Enabled' : 'Disabled'}
                    </span>
                    <Toggle
                      checked={connector.enabled}
                      onChange={(enabled) =>
                        handleToggleConnector(connector.id, connector.name, enabled)
                      }
                      label={`${connector.enabled ? 'Disable' : 'Enable'} ${connector.name}`}
                    />
                  </div>
                </div>
              )
            }))}
          </div>

          <div className="border-t border-line-soft px-5 py-3">
            <p className="flex items-start gap-1.5 text-[9px] leading-relaxed text-slate-600">
              <Info className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
              Connector changes apply to new investigations. All calls are simulated in this
              frontend checkpoint; production execution will require the documented public APIs.
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="panel overflow-hidden">
            <div className="border-b border-line-soft px-5 py-4">
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-accent" aria-hidden />
                <h2 className="text-[13px] font-semibold text-slate-100">Preferences</h2>
              </div>
              <p className="mt-1 text-[11px] text-slate-500">
                Stored locally in this browser. Changes save automatically.
              </p>
            </div>

            <div className="divide-y divide-line-soft/60">
              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <p className="text-[11px] font-medium text-slate-300">Data retention</p>
                  <p className="mt-0.5 text-[9px] text-slate-500">Applies to completed reports.</p>
                </div>
                <select
                  className="select max-w-[150px]"
                  value={settings.retentionDays}
                  onChange={(event) => updateSettings({ retentionDays: Number(event.target.value) })}
                  aria-label="Data retention period"
                >
                  {RETENTION_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <p className="text-[11px] font-medium text-slate-300">Automatic purge</p>
                  <p className="mt-0.5 text-[9px] text-slate-500">
                    Remove records past the retention window.
                  </p>
                </div>
                <Toggle
                  checked={settings.autoPurge}
                  onChange={(checked) => updateSettings({ autoPurge: checked })}
                  label="Automatic purge"
                />
              </div>

              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <p className="text-[11px] font-medium text-slate-300">Default depth</p>
                  <p className="mt-0.5 text-[9px] text-slate-500">Preselected on new investigations.</p>
                </div>
                <select
                  className="select max-w-[150px]"
                  value={settings.defaultDepth}
                  onChange={(event) =>
                    updateSettings({ defaultDepth: event.target.value as InvestigationDepth })
                  }
                  aria-label="Default investigation depth"
                >
                  {DEPTH_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <p className="text-[11px] font-medium text-slate-300">Synthetic record tags</p>
                  <p className="mt-0.5 text-[9px] text-slate-500">
                    Show a per-row demonstration label in results.
                  </p>
                </div>
                <Toggle
                  checked={settings.showSyntheticBadges}
                  onChange={(checked) => updateSettings({ showSyntheticBadges: checked })}
                  label="Show synthetic record tags"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 px-5 py-3.5">
                <div>
                  <p className="text-[11px] font-medium text-slate-300">
                    Default investigation connectors
                  </p>
                  <p className="mt-0.5 text-[9px] text-slate-500">
                    Connectors selected by default for new investigations.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {CONNECTORS.map((connector) => {
                    const isSelected = settings.defaultSelectedConnectors.includes(
                      connector.id,
                    )
                    return (
                      <button
                        key={connector.id}
                        type="button"
                        onClick={() => {
                          updateSettings({
                            defaultSelectedConnectors: isSelected
                              ? settings.defaultSelectedConnectors.filter(
                                  (id) => id !== connector.id,
                                )
                              : [
                                  ...settings.defaultSelectedConnectors,
                                  connector.id,
                                ],
                          })
                        }}
                        aria-pressed={isSelected}
                        className={cn(
                          'flex flex-col items-center gap-2 rounded-xl border p-3 text-left transition-colors',
                          isSelected
                            ? 'border-accent/40 bg-accent/[0.06]'
                            : 'border-line bg-ink-900/40 hover:border-ink-600',
                          !connector.enabled && 'opacity-50',
                        )}
                        disabled={!connector.enabled}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <BrandIcon
                            platform={connector.platform}
                            size="sm"
                            className="mt-0.5"
                          />
                          <span className={cn(
                            'text-[10px] font-semibold',
                            isSelected ? 'text-accent' : 'text-slate-300',
                          )}>
                            {connector.name}
                          </span>
                        </div>
                        {!isSelected &&
                          connector.status !== 'operational' && (
                            <span className="mt-0.5 text-[8px] uppercase tracking-[0.06em] text-amber-400">
                              {connector.status === 'degraded'
                                ? 'Limited availability'
                                : 'Unavailable'}
                            </span>
                          )}
                      </button>
                    )
                  })}
                </div>
              </div>

            <div className="border-t border-line-soft px-5 py-3">
              {confirmPreferencesReset ? (
                <div className="space-y-2.5">
                  <p className="text-[10px] leading-relaxed text-slate-400">
                    Restore all preferences and connector toggles to their defaults?
                  </p>
                  <div className="flex gap-2">
                    <button type="button" className="btn btn-danger btn-sm" onClick={handlePreferencesReset}>
                      Confirm reset
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() => setConfirmPreferencesReset(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 text-[10px] text-slate-500 transition-colors hover:text-slate-200"
                  onClick={() => setConfirmPreferencesReset(true)}
                >
                  <RotateCcw className="h-3 w-3" aria-hidden />
                  Reset preferences
                </button>
              )}
            </div>
          </div>

          <div className="panel p-5">
            <div className="flex items-center gap-2">
              <Database className="h-3.5 w-3.5 text-accent" aria-hidden />
              <h2 className="text-[13px] font-semibold text-slate-100">Data management</h2>
            </div>
            <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">
              Investigations are stored server-side via the FastAPI backend. Use the reports page
              to view, export, and print your investigation records.
            </p>
          </div>
        </div>
      </div>

      <div id="about" className="scroll-mt-24 grid items-start gap-4 lg:grid-cols-2">
        <div className="panel overflow-hidden">
          <div className="flex items-center gap-2 border-b border-line-soft px-5 py-4">
            <Info className="h-3.5 w-3.5 text-accent" aria-hidden />
            <h2 className="text-[13px] font-semibold text-slate-100">Application information</h2>
          </div>
          <dl className="divide-y divide-line-soft/60">
            {[
              { label: 'Product', value: 'FootprintX — OSINT Aggregation Platform' },
              { label: 'Version', value: 'v0.1.0 · local development' },
              { label: 'Environment', value: 'Local development · real API data' },
              { label: 'Frontend', value: 'React 19 · TypeScript · Tailwind CSS' },
              { label: 'Backend', value: 'FastAPI · live backend' },
              { label: 'Storage', value: 'Browser localStorage (settings) · SQLite (backend)' },
              { label: 'Data sources', value: 'Live public API responses' },
            ].map((row) => (
              <div key={row.label} className="flex items-start justify-between gap-4 px-5 py-2.5">
                <dt className="text-[10px] text-slate-500">{row.label}</dt>
                <dd className="max-w-[62%] text-right text-[10px] font-medium text-slate-300">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex items-center gap-1.5 border-t border-line-soft px-5 py-3">
            <Server className="h-3 w-3 text-slate-600" aria-hidden />
            <span className="text-[9px] text-slate-600">
              No network requests are issued by this build.
            </span>
          </div>
        </div>

        <div className="panel p-5">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-3.5 w-3.5 text-accent" aria-hidden />
            <h2 className="text-[13px] font-semibold text-slate-100">Responsible use</h2>
          </div>
          <ul className="mt-3 space-y-2.5">
            {[
              { icon: Eye, text: 'Only publicly accessible information and authorised APIs are in scope.' },
              { icon: Lock, text: 'No authentication bypass, private account access or credential harvesting.' },
              { icon: ShieldCheck, text: 'No password-reset enumeration or circumvention of platform restrictions.' },
              { icon: FileJson, text: 'No access to leaked, stolen or unauthorised private datasets.' },
              { icon: Clock, text: 'Retention windows and rate limits are respected by design.' },
              { icon: Database, text: 'Every result requires human review before any conclusion is drawn.' },
            ].map((item) => {
              const Icon = item.icon
              return (
                <li key={item.text} className="flex items-start gap-2.5">
                  <Icon className="mt-0.5 h-3 w-3 shrink-0 text-slate-500" aria-hidden />
                  <span className="text-[10px] leading-relaxed text-slate-400">{item.text}</span>
                </li>
              )
            })}
          </ul>
          <p className="mt-4 border-t border-line-soft pt-3 text-[9px] leading-relaxed text-slate-600">
            FootprintX is intended for authorised security research, fraud investigation and
            journalistic verification. Misuse is prohibited.
          </p>
          <Link
            to="/investigate"
            className="mt-4 inline-flex items-center gap-1 text-[10px] text-slate-500 transition-colors hover:text-cyan-200"
          >
            Start an authorised investigation
            <ExternalLink className="h-3 w-3" aria-hidden />
          </Link>
        </div>
      </div>
    </div>
  )
}
