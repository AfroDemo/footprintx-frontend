import { Link } from 'react-router-dom'
import { cn } from '@/utils/cn'

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'relative grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-accent/25 bg-accent/[0.07] text-accent',
        className,
      )}
      aria-hidden
    >
      <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
        <circle cx="12" cy="12" r="8.25" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1.2" />
        <circle cx="12" cy="12" r="4.75" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" />
        <path d="M12 12L18.5 5.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="12" cy="12" r="1.4" fill="currentColor" />
        <circle cx="17.6" cy="6.4" r="1.5" fill="#2dd4bf" />
      </svg>
    </span>
  )
}

export function Logo({ compact = false, textClassName }: { compact?: boolean; textClassName?: string }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5" aria-label="FootprintX dashboard">
      <LogoMark className="transition-shadow group-hover:shadow-glow" />
      {!compact ? (
        <span className={cn('min-w-0', textClassName)}>
          <span className="block text-[13px] font-bold leading-none tracking-[0.2em] text-slate-100">
            FOOTPRINT<span className="text-accent">X</span>
          </span>
          <span className="mt-1 block text-[9px] font-medium uppercase leading-none tracking-[0.18em] text-slate-500">
            OSINT Aggregation
          </span>
        </span>
      ) : null}
    </Link>
  )
}
