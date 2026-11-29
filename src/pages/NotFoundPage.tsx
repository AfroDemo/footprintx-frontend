import { Link } from 'react-router-dom'
import { Compass, Radar } from 'lucide-react'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Page not found')

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="panel w-full max-w-md p-8 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl border border-accent/20 bg-accent/[0.07] text-accent">
          <Compass className="h-5 w-5" aria-hidden />
        </span>
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
          Error 404
        </p>
        <h1 className="mt-2 text-lg font-semibold tracking-tight text-slate-50">Signal lost</h1>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
          The page you requested does not exist in this workspace. Return to the dashboard or start
          a new investigation.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to="/" className="btn btn-outline btn-sm">
            Dashboard
          </Link>
          <Link to="/investigate" className="btn btn-primary btn-sm">
            <Radar className="h-3.5 w-3.5" aria-hidden />
            New investigation
          </Link>
        </div>
      </div>
    </div>
  )
}
