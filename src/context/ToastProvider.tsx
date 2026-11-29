import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { CircleCheck, Info, TriangleAlert, X, XCircle } from 'lucide-react'
import { ToastContext } from './toast-context'
import type { ToastInput } from './toast-context'
import { cn } from '@/utils/cn'
import type { ToastMessage } from '@/types'

const VARIANT_STYLES: Record<ToastMessage['variant'], { icon: typeof Info; className: string; iconClass: string }> = {
  success: {
    icon: CircleCheck,
    className: 'border-verified/25 bg-ink-800/95',
    iconClass: 'text-verified',
  },
  info: {
    icon: Info,
    className: 'border-accent/25 bg-ink-800/95',
    iconClass: 'text-accent',
  },
  warning: {
    icon: TriangleAlert,
    className: 'border-possible/25 bg-ink-800/95',
    iconClass: 'text-possible',
  },
  error: {
    icon: XCircle,
    className: 'border-danger/25 bg-ink-800/95',
    iconClass: 'text-danger',
  },
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const timers = useRef(new Map<string, number>())

  const dismissToast = useCallback((id: string) => {
    const timer = timers.current.get(id)
    if (timer) window.clearTimeout(timer)
    timers.current.delete(id)
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const pushToast = useCallback(
    (toast: ToastInput) => {
      const id =
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `toast-${Date.now()}-${Math.round(Math.random() * 1000)}`

      setToasts((current) => [...current.slice(-3), { ...toast, id }])
      const timer = window.setTimeout(() => {
        timers.current.delete(id)
        setToasts((current) => current.filter((entry) => entry.id !== id))
      }, 5200)
      timers.current.set(id, timer)
    },
    [],
  )

  useEffect(() => {
    const activeTimers = timers.current
    return () => {
      activeTimers.forEach((timer) => window.clearTimeout(timer))
      activeTimers.clear()
    }
  }, [])

  const value = useMemo(() => ({ pushToast, dismissToast }), [pushToast, dismissToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[100] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((toast) => {
          const styles = VARIANT_STYLES[toast.variant]
          const Icon = styles.icon
          return (
            <div
              key={toast.id}
              className={cn(
                'animate-fade-up pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border p-3.5 shadow-2xl backdrop-blur-md',
                styles.className,
              )}
            >
              <Icon className={cn('mt-0.5 h-4.5 w-4.5 shrink-0', styles.iconClass)} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-100">{toast.title}</p>
                {toast.description ? (
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{toast.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded-md p-1 text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-200"
                aria-label="Dismiss notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )
        })}
      </div>
    </ToastContext.Provider>
  )
}
