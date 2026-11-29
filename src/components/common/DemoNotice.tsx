import { ShieldCheck } from 'lucide-react'
import { cn } from '@/utils/cn'

export function DemoNotice({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.045] px-4 py-3',
        className,
      )}
      role="note"
    >
      <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border border-amber-400/25 bg-amber-400/10 text-amber-300">
        <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-200/90">
          Demonstration dataset · synthetic records
        </p>
        <p className="mt-1 text-[11px] leading-relaxed text-amber-100/55">
          Every investigation, profile and confidence score in this build is fabricated for the UI
          checkpoint. No external sources are queried and no real identities are represented. A
          matching username never establishes that accounts belong to the same individual.
        </p>
      </div>
    </div>
  )
}
