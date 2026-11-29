import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, AtSign, Mail, Phone, Zap } from 'lucide-react'
import type { IdentifierType } from '@/types'
import { IDENTIFIER_TYPES } from '@/types'
import { validateIdentifier } from '@/utils/validation'
import { identifierTypeLabel } from '@/utils/format'
import { cn } from '@/utils/cn'

const TYPE_CONFIG = {
  username: { icon: AtSign, placeholder: 'e.g. novasec', label: 'Username' },
  email: { icon: Mail, placeholder: 'e.g. analyst@example.org', label: 'Email' },
  phone: { icon: Phone, placeholder: 'e.g. +33612345678', label: 'Phone' },
} as const

const EXAMPLES: Array<{ type: IdentifierType; value: string }> = [
  { type: 'username', value: 'novasec' },
  { type: 'email', value: 'a.moreau@proton.me' },
  { type: 'phone', value: '+33 6 12 34 56 78' },
]

export function QuickInvestigation() {
  const navigate = useNavigate()
  const inputId = useId()
  const [type, setType] = useState<IdentifierType>('username')
  const [value, setValue] = useState('')
  const [error, setError] = useState<string | null>(null)

  const ActiveIcon = TYPE_CONFIG[type].icon

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const result = validateIdentifier(type, value)
    if (!result.valid) {
      setError(result.error)
      return
    }
    setError(null)
    navigate(`/investigate?type=${type}&identifier=${encodeURIComponent(value.trim())}`)
  }

  const applyExample = (example: { type: IdentifierType; value: string }) => {
    setType(example.type)
    setValue(example.value)
    setError(null)
  }

  return (
    <div className="panel flex flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[13px] font-semibold text-slate-100">Quick investigation</h2>
          <p className="mt-1 text-[11px] text-slate-500">Start with a public identifier.</p>
        </div>
        <span className="grid h-8 w-8 place-items-center rounded-lg border border-accent/20 bg-accent/10 text-accent">
          <Zap className="h-4 w-4" aria-hidden />
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex-1 space-y-3">
        <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-ink-900/50 p-1">
          {IDENTIFIER_TYPES.map((identifierType) => {
            const config = TYPE_CONFIG[identifierType]
            const Icon = config.icon
            const isActive = type === identifierType
            return (
              <button
                key={identifierType}
                type="button"
                onClick={() => {
                  setType(identifierType)
                  setError(null)
                }}
                className={cn(
                  'flex items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] font-medium transition-colors',
                  isActive
                    ? 'bg-ink-700 text-cyan-100 shadow-sm'
                    : 'text-slate-500 hover:text-slate-300',
                )}
                aria-pressed={isActive}
              >
                <Icon className="h-3 w-3" aria-hidden />
                {config.label}
              </button>
            )
          })}
        </div>

        <div>
          <label htmlFor={inputId} className="sr-only">
            {identifierTypeLabel(type)}
          </label>
          <div className="relative">
            <ActiveIcon
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
              aria-hidden
            />
            <input
              id={inputId}
              value={value}
              onChange={(event) => {
                setValue(event.target.value)
                setError(null)
              }}
              placeholder={TYPE_CONFIG[type].placeholder}
              className="input pl-9 font-mono text-[12px]"
              aria-invalid={error ? 'true' : undefined}
              aria-describedby={error ? `${inputId}-error` : undefined}
              autoComplete="off"
              spellCheck={false}
            />
          </div>
          {error ? (
            <p id={`${inputId}-error`} className="mt-1.5 text-[10px] text-rose-300">
              {error}
            </p>
          ) : null}
        </div>

        <button type="submit" className="btn btn-primary w-full">
          Continue
          <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </button>
      </form>

      <div className="mt-4 border-t border-line-soft pt-3">
        <p className="label-xs">Example identifiers</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {EXAMPLES.map((example) => (
            <button
              key={example.value}
              type="button"
              onClick={() => applyExample(example)}
              className="chip max-w-full font-mono text-[10px]"
            >
              <span className="truncate">{example.value}</span>
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[10px] leading-relaxed text-slate-600">
          Authorisation is confirmed on the next step. Demo identifiers only.
        </p>
      </div>
    </div>
  )
}
