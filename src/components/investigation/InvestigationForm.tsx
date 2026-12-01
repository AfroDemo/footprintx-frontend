import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  AtSign,
  Check,
  CheckCircle,
  Layers,
  Lock,
  Mail,
  Network,
  Phone,
  Radar,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react'
import type { IdentifierType, InvestigationDepth } from '@/types'
import { useSettings } from '@/context/settings-context'
import { useToast } from '@/context/toast-context'
import { createInvestigation } from '@/services/investigationService'
import { validateIdentifier } from '@/utils/validation'
import { cn } from '@/utils/cn'
import { DemoBadge } from '@/components/common/Badge'
import { BrandIcon } from '@/components/common/BrandIcon'
import { CONNECTORS } from '@/data/connectors'

const TYPE_OPTIONS: Array<{
  type: IdentifierType
  label: string
  hint: string
  icon: typeof AtSign
  placeholder: string
}> = [
  { type: 'username', label: 'Username', hint: 'Handles & aliases', icon: AtSign, placeholder: 'novasec' },
  { type: 'email', label: 'Email', hint: 'Public email profiles', icon: Mail, placeholder: 'analyst@example.org' },
  { type: 'phone', label: 'Phone', hint: 'E.164 number', icon: Phone, placeholder: '+33612345678' },
]

const EXAMPLES: Record<IdentifierType, string[]> = {
  username: ['novasec', 'orbitalfox', 'kernelpanic'],
  email: ['a.moreau@proton.me', 'j.rivera@fastmail.com'],
  phone: ['+33 6 12 34 56 78'],
}

const DEPTH_OPTIONS: Array<{
  depth: InvestigationDepth
  label: string
  description: string
  sources: number
  estimate: string
  icon: typeof Zap
  recommended?: boolean
}> = [
  {
    depth: 'quick',
    label: 'Quick',
    description: 'Fast surface check across core sources.',
    sources: 3,
    estimate: '~1.5 s',
    icon: Zap,
  },
  {
    depth: 'standard',
    label: 'Standard',
    description: 'Balanced coverage and correlation.',
    sources: 5,
    estimate: '~2.2 s',
    icon: Layers,
    recommended: true,
  },
  {
    depth: 'deep',
    label: 'Deep',
    description: 'Maximum source coverage for review.',
    sources: 7,
    estimate: '~2.8 s',
    icon: Network,
  },
]

export function InvestigationForm({ initialType, initialValue, onComplete }: {
  initialType?: IdentifierType
  initialValue?: string
  onComplete: (investigation: import('@/types').Investigation) => void
}) {
  const { settings } = useSettings()
  const { pushToast } = useToast()

  const [type, setType] = useState<IdentifierType>(initialType ?? 'username')
  const [value, setValue] = useState(initialValue ?? '')
  const [depth, setDepth] = useState<InvestigationDepth>(settings.defaultDepth)
  const [selectedConnectors, setSelectedConnectors] = useState<string[]>(() => {
    const saved = settings.defaultSelectedConnectors
    return saved.length > 0 ? [...saved] : ['github', 'bluesky']
  })
  const [authorised, setAuthorised] = useState(false)
  const [touched, setTouched] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [runError, setRunError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (initialType) setType(initialType)
    if (initialValue !== undefined) {
      setValue(initialValue)
      setTouched(false)
      setAttempted(false)
    }
  }, [initialType, initialValue])

  const validation = useMemo(() => validateIdentifier(type, value), [type, value])
  const activeType = TYPE_OPTIONS.find((option) => option.type === type) ?? TYPE_OPTIONS[0]
  const ActiveIcon = activeType.icon
  const showError = (touched || attempted) && !validation.valid

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setAttempted(true)

    if (!validation.valid) {
      setRunError(null)
      inputRef.current?.focus()
      return
    }
    if (!authorised) {
      setAuthError('Confirm the authorisation declaration before starting an investigation.')
      return
    }

    setAuthError(null)
    setRunError(null)
    setLoading(true)

    try {
      const investigation = await createInvestigation({
        type,
        value: value.trim(),
        depth,
        connectors: selectedConnectors,
      })

      const foundProfiles = (investigation.results ?? []).filter(
        (result) => result.discoveryStatus === 'found',
      ).length

      const isPartialCoverage =
        investigation.status === 'completed_with_errors'

      pushToast({
        title: isPartialCoverage
          ? 'Investigation completed with partial coverage'
          : 'Investigation complete',
        description: `${foundProfiles} profile${foundProfiles === 1 ? '' : 's'} discovered · ${investigation.connectorsQueried} connector${investigation.connectorsQueried === 1 ? '' : 's'} queried · ${investigation.id}`,
        variant: 'success',
      })
      onComplete(investigation)
    } catch (error) {
      setLoading(false)
      setRunError(
        error instanceof Error
          ? error.message
          : 'The investigation could not be completed. No data was retained.',
      )
      pushToast({
        title: 'Investigation could not be completed',
        description: 'The investigation could not be completed. No data was retained.',
        variant: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="panel overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-soft px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-[13px] font-semibold text-slate-100">Investigation target</h2>
          <p className="mt-1 text-[11px] text-slate-500">
            Select an identifier type and provide a publicly visible identifier.
          </p>
        </div>
        <DemoBadge />
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6" noValidate>
        {runError ? (
          <div role="alert" className="rounded-lg border border-danger/25 bg-danger/[0.06] px-3.5 py-2.5 text-[11px] text-rose-200">
            {runError}
          </div>
        ) : null}

        <fieldset>
          <legend className="label-xs">Identifier type</legend>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {TYPE_OPTIONS.map((option) => {
              const Icon = option.icon
              const isActive = option.type === type
              return (
                <button
                  key={option.type}
                  type="button"
                  onClick={() => {
                    setType(option.type)
                    setTouched(false)
                    setAttempted(false)
                  }}
                  aria-pressed={isActive}
                  className={cn(
                    'relative flex flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors',
                    isActive
                      ? 'border-accent/40 bg-accent/[0.07]'
                      : 'border-line bg-ink-900/40 hover:border-ink-600 hover:bg-ink-800/50',
                  )}
                >
                  <span className="flex items-center gap-2">
                    <Icon className={cn('h-3.5 w-3.5', isActive ? 'text-accent' : 'text-slate-500')} aria-hidden />
                    <span className={cn('text-[12px] font-semibold', isActive ? 'text-cyan-50' : 'text-slate-300')}>
                      {option.label}
                    </span>
                  </span>
                  <span className="text-[9px] text-slate-500">{option.hint}</span>
                  {isActive ? (
                    <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-accent shadow-[0_0_8px_rgba(34,211,238,0.9)]" aria-hidden />
                  ) : null}
                </button>
              )
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor="identifier-value" className="label-xs">
            {activeType.label} value
          </label>
          <div className="relative mt-2.5">
            <ActiveIcon
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
              aria-hidden
            />
            <input
              ref={inputRef}
              id="identifier-value"
              value={value}
              onChange={(event) => {
                setValue(event.target.value)
                setRunError(null)
              }}
              onBlur={() => setTouched(true)}
              placeholder={activeType.placeholder}
              className="input h-11 pl-10 font-mono text-[13px]"
              aria-invalid={showError ? 'true' : undefined}
              aria-describedby={showError ? 'identifier-error' : 'identifier-help'}
              autoComplete="off"
              spellCheck={false}
              inputMode={type === 'phone' ? 'tel' : type === 'email' ? 'email' : 'text'}
              disabled={loading}
            />
          </div>
          {showError ? (
            <p id="identifier-error" role="alert" className="mt-1.5 flex items-start gap-1.5 text-[10px] leading-relaxed text-rose-300">
              {validation.error}
            </p>
          ) : (
            <p id="identifier-help" className="mt-1.5 text-[10px] text-slate-500">
              {validation.valid ? (
                <>
                  Normalised as{' '}
                  <span className="font-mono text-slate-400">{validation.normalized}</span>
                </>
              ) : (
                'Only public identifiers. Do not enter credentials, passwords or private data.'
              )}
            </p>
          )}

          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="text-[9px] uppercase tracking-[0.12em] text-slate-600">Try</span>
            {EXAMPLES[type].map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => {
                  setValue(example)
                  setTouched(false)
                  setAttempted(false)
                }}
                className="chip font-mono text-[10px]"
                disabled={loading}
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        <fieldset>
          <div className="flex items-center justify-between gap-3">
            <legend className="label-xs">Investigation depth</legend>
            <span className="text-[9px] text-slate-600">Number of sources queried</span>
          </div>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
            {DEPTH_OPTIONS.map((option) => {
              const Icon = option.icon
              const isActive = option.depth === depth
              return (
                <button
                  key={option.depth}
                  type="button"
                  onClick={() => setDepth(option.depth)}
                  aria-pressed={isActive}
                  className={cn(
                    'rounded-xl border p-3 text-left transition-colors',
                    isActive
                      ? 'border-accent/40 bg-accent/[0.06]'
                      : 'border-line bg-ink-900/40 hover:border-ink-600',
                  )}
                  disabled={loading}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5">
                      <Icon className={cn('h-3 w-3', isActive ? 'text-accent' : 'text-slate-500')} aria-hidden />
                      <span className={cn('text-[11px] font-semibold', isActive ? 'text-cyan-50' : 'text-slate-300')}>
                        {option.label}
                      </span>
                    </span>
                    {option.recommended ? (
                      <span className="rounded border border-accent/20 bg-accent/10 px-1 py-0.5 font-mono text-[7px] uppercase tracking-[0.08em] text-accent/80">
                        Rec
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1.5 text-[9px] leading-relaxed text-slate-500">{option.description}</p>
                  <p className="mt-2 font-mono text-[8px] uppercase tracking-[0.06em] text-slate-600">
                    {option.sources} sources · {option.estimate}
                  </p>
                </button>
              )
            })}
          </div>
          </fieldset>

          <fieldset>
            <div className="flex items-center justify-between gap-3">
              <legend className="label-xs">Connector sources</legend>
              <span className="text-[9px] text-slate-600">
                Select sources to query for this investigation.
              </span>
            </div>
            <div className="mt-2.5 grid gap-2 sm:grid-cols-4">
              {CONNECTORS.map((connector) => {
                const isSelected = selectedConnectors.includes(connector.id)
                const isDisabled = !connector.enabled
                return (
                  <button
                    key={connector.id}
                    type="button"
                    onClick={() => {
                      if (isDisabled) return
                      setSelectedConnectors((prev) =>
                        prev.includes(connector.id)
                          ? prev.filter((id) => id !== connector.id)
                          : [...prev, connector.id]
                      )
                    }}
                    aria-pressed={isSelected}
                    className={cn(
                      'flex flex-col items-center gap-2 rounded-xl border p-3 text-left transition-colors',
                      isSelected
                        ? 'border-accent/40 bg-accent/[0.06]'
                        : 'border-line bg-ink-900/40 hover:border-ink-600',
                      isDisabled && 'opacity-50',
                    )}
                    disabled={isDisabled}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <BrandIcon platform={connector.platform} size="sm" className="mt-0.5" />
                      <span className={cn('text-[11px] font-semibold', isSelected ? 'text-accent' : 'text-slate-300')}>
                        {connector.name}
                      </span>
                    </div>
                    {isSelected ? (
                      <CheckCircle className="h-4 w-4 text-accent" aria-hidden />
                    ) : (
                      <Check className="h-4 w-4 text-slate-600/50" aria-hidden />
                    )}
                    <p className="mt-1.5 text-[9px] leading-relaxed text-slate-500">
                      {connector.description}
                    </p>
                    {!isSelected && connector.status !== 'operational' && (
                      <span className="mt-0.5 text-[8px] uppercase tracking-[0.06em] text-amber-400">
                        {connector.status === 'degraded' ? 'Limited availability' : 'Unavailable'}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
            <p className="mt-1.5 text-[9px] text-slate-500">
              {selectedConnectors.length} source{selectedConnectors.length === 1 ? '' : 's'} selected
            </p>
          </fieldset>

        <div
          className={cn(
            'rounded-xl border p-4 transition-colors',
            authError ? 'border-danger/35 bg-danger/[0.04]' : 'border-line bg-ink-900/40',
          )}
        >
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={authorised}
              onChange={(event) => {
                setAuthorised(event.target.checked)
                if (event.target.checked) setAuthError(null)
              }}
              className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-line bg-ink-900 accent-cyan-400"
              aria-describedby="authorisation-description"
              aria-invalid={authError ? 'true' : undefined}
              disabled={loading}
            />
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-200">
                <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden />
                Authorisation declaration
                <span className="text-danger" aria-hidden>
                  *
                </span>
              </span>
              <span id="authorisation-description" className="mt-1.5 block text-[10px] leading-relaxed text-slate-500">
                I confirm that I am authorised to investigate this identifier for a legitimate
                purpose, that I will only use publicly accessible information, and that I will not
                use FootprintX for harassment, stalking, doxxing or any unlawful activity.
              </span>
            </span>
          </label>
          {authError ? (
            <p role="alert" className="mt-2.5 text-[10px] text-rose-300">
              {authError}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-line-soft pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex max-w-xs items-start gap-1.5 text-[9px] leading-relaxed text-slate-600">
            <Lock className="mt-0.5 h-3 w-3 shrink-0" aria-hidden />
            Queries are logged against the workspace and retained according to your data policy.
          </p>
          <button type="submit" className="btn btn-primary btn-lg shrink-0" disabled={loading}>
            {loading ? (
              <>
                <Radar className="h-4 w-4 animate-spin" aria-hidden />
                Running…
              </>
            ) : (
              <>
                <Radar className="h-4 w-4" aria-hidden />
                Start investigation
                <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </>
            )}
          </button>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-center text-[9px] text-slate-600">
          <Sparkles className="h-2.5 w-2.5" aria-hidden />
          Real API calls to the FastAPI backend — no simulated data.
        </p>
      </form>
    </div>
  )
}
