import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { DemoNotice } from '@/components/common/DemoNotice'
import { InvestigationForm } from '@/components/investigation/InvestigationForm'
import { CollectionPlan } from '@/components/investigation/CollectionPlan'
import { useInvestigations } from '@/context/investigations-context'
import { IDENTIFIER_TYPES } from '@/types'
import type { IdentifierType, Investigation } from '@/types'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function InvestigatePage() {
  useDocumentTitle('New investigation')
  const navigate = useNavigate()
  const { addInvestigation } = useInvestigations()
  const [searchParams] = useSearchParams()

  const rawType = searchParams.get('type')
  const initialType: IdentifierType = IDENTIFIER_TYPES.includes(rawType as IdentifierType)
    ? (rawType as IdentifierType)
    : 'username'
  const initialValue = searchParams.get('identifier') ?? ''

  const handleComplete = (investigation: Investigation) => {
    addInvestigation(investigation)
    navigate(`/investigations/${investigation.id}`)
  }

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Collection"
        title="New investigation"
        description="Provide a single public identifier. FootprintX normalises the input, queries enabled discovery connectors and scores every returned profile for review."
        actions={
          <Link to="/investigations" className="btn btn-outline">
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
            Investigation history
          </Link>
        }
      />

      <DemoNotice />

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
