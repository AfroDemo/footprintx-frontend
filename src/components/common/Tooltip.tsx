import type { ReactNode } from 'react'
import { cn } from '@/utils/cn'

interface TooltipProps {
  label: ReactNode
  children: ReactNode
  className?: string
}

export function Tooltip({ label, children, className }: TooltipProps) {
  return (
    <span className={cn('group/tooltip relative inline-flex', className)}>
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute bottom-full left-1/2 z-50 mb-2 w-max max-w-[240px] -translate-x-1/2 translate-y-1 rounded-md border border-ink-600 bg-ink-900 px-2.5 py-1.5 text-[11px] font-medium leading-snug text-slate-200 opacity-0 shadow-xl transition-all duration-150 group-hover/tooltip:translate-y-0 group-hover/tooltip:opacity-100 group-focus-within/tooltip:translate-y-0 group-focus-within/tooltip:opacity-100"
      >
        {label}
      </span>
    </span>
  )
}
