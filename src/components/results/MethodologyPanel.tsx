import { ShieldCheck } from 'lucide-react'
import { DiscoveryStatusBadge } from '@/components/common/Badge'

const EXPLANATIONS = [
  {
    status: 'found' as const,
    text:
      'A public profile was discovered by the source API. The source confirmed the profile exists (source verified), but this does not prove that multiple profiles belong to the same person.',
  },
  {
    status: 'not-found' as const,
    text:
      'The source returned no matching public profile for this identifier.',
  },
  {
    status: 'error' as const,
    text:
      'The source could not be queried or returned an error. Treat as unconfirmed — the connector may be temporarily unavailable.',
  },
]

export function MethodologyPanel() {
  return (
    <div className="panel p-5">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden />
        <h2 className="text-[13px] font-semibold text-slate-100">Result methodology</h2>
      </div>

      <div className="mt-4 space-y-3.5">
        {EXPLANATIONS.map((entry) => (
          <div key={entry.status} className="flex items-start gap-2.5">
            <div className="mt-0.5 shrink-0">
              <DiscoveryStatusBadge status={entry.status} />
            </div>
            <p className="text-[10px] leading-relaxed text-slate-400">{entry.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-2 border-t border-line-soft pt-3.5">
        <p className="text-[9px] leading-relaxed text-slate-500">
          Confidence scores are heuristic indicators derived from source response metadata. They
          are not identity proof.
        </p>
        <p className="text-[9px] leading-relaxed text-slate-600">
          Source verification confirms that a profile exists at the source. It does not prove
          account ownership or that multiple profiles belong to the same individual. Confirm
          findings through authorised, lawful channels before acting on them.
        </p>
      </div>
    </div>
  )
}
