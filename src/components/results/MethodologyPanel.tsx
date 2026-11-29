import { ShieldCheck } from 'lucide-react'
import { MatchStatusBadge } from '@/components/common/Badge'

const EXPLANATIONS = [
  {
    status: 'verified' as const,
    text: 'Profile existence was confirmed by the source API and public metadata is consistent. This still does not prove that accounts share an owner.',
  },
  {
    status: 'possible' as const,
    text: 'Handle or username similarity only. Requires manual review and additional corroboration before any attribution is made.',
  },
  {
    status: 'unverified' as const,
    text: 'A record was returned by a source without a usable correlation signal. Treat it as an unconfirmed lead.',
  },
]

export function MethodologyPanel() {
  return (
    <div className="panel p-5">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-3.5 w-3.5 text-accent" aria-hidden />
        <h2 className="text-[13px] font-semibold text-slate-100">Match methodology</h2>
      </div>

      <div className="mt-4 space-y-3.5">
        {EXPLANATIONS.map((entry) => (
          <div key={entry.status} className="flex items-start gap-2.5">
            <div className="mt-0.5 shrink-0">
              <MatchStatusBadge status={entry.status} />
            </div>
            <p className="text-[10px] leading-relaxed text-slate-400">{entry.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 space-y-2 border-t border-line-soft pt-3.5">
        <p className="text-[9px] leading-relaxed text-slate-500">
          Confidence scores are heuristic indicators derived from source response metadata and
          handle similarity. They are not identity proof.
        </p>
        <p className="text-[9px] leading-relaxed text-slate-600">
          Every record in this build is synthetic demonstration data. Confirm findings through
          authorised, lawful channels before acting on them.
        </p>
      </div>
    </div>
  )
}
