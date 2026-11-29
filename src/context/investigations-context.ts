import { createContext, useContext } from 'react'
import type { Investigation } from '@/types'

export interface InvestigationsContextValue {
  investigations: Investigation[]
  addInvestigation: (investigation: Investigation) => void
  getInvestigation: (id: string) => Investigation | undefined
  resetDemoData: () => void
}

export const InvestigationsContext = createContext<InvestigationsContextValue | null>(null)

export function useInvestigations(): InvestigationsContextValue {
  const context = useContext(InvestigationsContext)
  if (!context) {
    throw new Error('useInvestigations must be used within an InvestigationsProvider')
  }
  return context
}
