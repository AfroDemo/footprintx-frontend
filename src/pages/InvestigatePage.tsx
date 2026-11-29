import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { InvestigationForm } from '@/components/investigation/InvestigationForm'
import { CollectionPlan } from '@/components/investigation/CollectionPlan'
import { IDENTIFIER_TYPES } from '@/types'
import type { IdentifierType, Investigation } from '@/types'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function InvestigatePage() {
  useDocumentTitle('New investigation')
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const rawType = searchParams.get('type')
  const initialType: IdentifierType = IDENTIFIER_TYPES.includes(rawType as IdentifierType)
    ? (rawType as IdentifierType)
    : 'username'
  const initialValue = searchParams.get('identifier') ?? ''

  const handleComplete = (investigation: Investigation) => {
    navigate(`/investigations/${investigation.id}`)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Collection"
        title="New investigation"
        description="Provide a single public identifier. FootprintX queries enabled discovery connectors and returns normalised results."
        actions={
          <Link to="/investigations" className="btn btn-outline">
            <ArrowLeft className="h-3 w-3" aria-hidden />
            Investigation history
          </Link>
        }
      />

      <div className="grid items-start gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <InvestigationForm
            key={`${initialType}:${initialValue}`}
            initialType={initialType}
            initialValue={initialValue}
            onComplete={handleComplete}
          />
        </div>
        <CollectionPlan />
      </div>
    </div>
  )
}
