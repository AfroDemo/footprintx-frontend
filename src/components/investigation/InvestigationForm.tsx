import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  AtSign,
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
import type { IdentifierType, Investigation, InvestigationDepth, MatchStatus } from '@/types'
import { CONNECTORS } from '@/data/connectors'
import { useInvestigations } from '@/context/investigations-context'
import { useSettings } from '@/context/settings-context'
import { useToast } from '@/context/toast-context'
import { runMockInvestigation } from '@/services/mockInvestigation'
import type { InvestigationProgress } from '@/services/mockInvestigation'
import { validateIdentifier, buildIdentifier } from '@/utils/validation'
import { nextInvestigationId } from '@/utils/id'
import { pluralize } from '@/utils/format'
import { cn } from '@/utils/cn'
import { DemoBadge } from '@/components/common/Badge'
import { InvestigationProgressPanel } from './InvestigationProgressPanel'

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

interface InvestigationFormProps {
  initialType?: IdentifierType
  initialValue?: string
  onComplete: (investigation: Investigation) => void
}

function buildSummary(results: Investigation['results']): string {
  if (results.length === 0) {
    return 'No public profiles were resolved for this identifier. Consider a different identifier type or verify the input.'
  }
  const count = (status: MatchStatus) => results.filter((result) => result.matchStatus === status).length
  const verified = count('verified')
  const possible = count('possible')
  const unverified = count('unverified')

  const parts: string[] = []
  if (verified > 0) parts.push(`${verified} verified public ${pluralize(verified, 'profile')}`)
  if (possible > 0) parts.push(`${possible} possible ${pluralize(possible, 'match', 'matches')}`)
  if (unverified > 0) parts.push(`${unverified} unverified ${pluralize(unverified, 'record')}`)

  return `${parts.join(', ')}. Identity correlation across platforms remains unconfirmed and requires manual review.`
}

export function InvestigationForm({ initialType, initialValue, onComplete }: InvestigationFormProps) {
  const { investigations } = useInvestigations()
  const { settings } = useSettings()
  const { pushToast } = useToast()

  const [type, setType] = useState<IdentifierType>(initialType ?? 'username')
  const [value, setValue] = useState(initialValue ?? '')
  const [depth, setDepth] = useState<InvestigationDepth>(settings.defaultDepth)
  const [authorised, setAuthorised] = useState(false)
  const [touched, setTouched] = useState(false)
  const [attempted, setAttempted] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [runError, setRunError] = useState<string | null>(null)
  const [progress, setProgress] = useState<InvestigationProgress | null>(null)

  const inputRef = useRef<HTMLInputElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    return () => abortRef.current?.abort()
  }, [])

  const validation = useMemo(() => validateIdentifier(type, value), [type, value])
  const activeType = TYPE_OPTIONS.find((option) => option.type === type) ?? TYPE_OPTIONS[0]
  const ActiveIcon = activeType.icon
  const showError = (touched || attempted) && !validation.valid

  const enabledConnectorCount = CONNECTORS.filter(
    (connector) => settings.connectorOverrides[connector.id] ?? connector.enabled,
  ).length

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

    const controller = new AbortController()
    abortRef.current = controller
    const startedAt = new Date()
    const investigationId = nextInvestigationId(investigations)

    setProgress({
      stageIndex: 0,
      totalStages: 4,
      label: 'Validating identifier',
      detail: 'Normalising input and checking authorisation policy.',
      progress: 0,
    })

    try {
      const result = await runMockInvestigation({
        investigationId,
        type,
        value: value.trim(),
        normalized: validation.normalized,
        depth,
        operator: 'A. Mercer',
        connectorsQueried: enabledConnectorCount,
        signal: controller.signal,
        onProgress: (next) => setProgress(next),
      })

      const investigation: Investigation = {
        id: investigationId,
        identifier: buildIdentifier(type, value),
        status: result.results.length > 0 ? 'completed' : 'failed',
        createdAt: startedAt.toISOString(),
        completedAt: result.completedAt,
        durationMs: result.durationMs,
        depth,
        operator: 'A. Mercer',
        connectorsQueried: enabledConnectorCount,
        connectorsFailed: 0,
        results: result.results,
        summary: buildSummary(result.results),
        demo: true,
      }

      pushToast({
        title: 'Investigation complete',
        description: `${investigation.results.length} profiles normalised · ${investigation.id}`,
        variant: 'success',
      })
      onComplete(investigation)
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return
      }
      setProgress(null)
      setRunError('The investigation could not be completed. No data was retained. Please try again.')
      pushToast({
        title: 'Investigation failed',
        description: 'The simulated run was interrupted. No data was retained.',
        variant: 'error',
      })
    } finally {
      abortRef.current = null
    }
  }

  const handleCancel = () => {
    abortRef.current?.abort()
    setProgress(null)
    pushToast({
      title: 'Investigation cancelled',
      description: 'The simulated run was stopped. No data was retained.',
      variant: 'info',
    })
  }

  if (progress) {
    return (
      <InvestigationProgressPanel
        identifier={validation.normalized || value}
        progress={progress}
        onCancel={handleCancel}
      />
    )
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
        <DemoBadge label="Synthetic results" />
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
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        <fieldset>
          <div className="flex items-center justify-between gap-3">
            <legend className="label-xs">Investigation depth</legend>
            <span className="text-[9px] text-slate-600">Demo execution</span>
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
            Queries are simulated, logged against the workspace and retained according to your
            data policy.
          </p>
          <button type="submit" className="btn btn-primary btn-lg shrink-0">
            <Radar className="h-4 w-4" aria-hidden />
            Start investigation
            <ArrowRight className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>

        <p className="flex items-center justify-center gap-1.5 text-center text-[9px] text-slate-600">
          <Sparkles className="h-2.5 w-2.5" aria-hidden />
          This checkpoint runs a simulated collection — no external requests are made.
        </p>
      </form>
    </div>
  )
}
