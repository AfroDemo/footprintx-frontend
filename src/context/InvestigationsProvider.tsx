import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { SEED_INVESTIGATIONS } from '@/data/investigations'
import { readStorage, writeStorage } from '@/services/storage'
import type { Investigation } from '@/types'
import { InvestigationsContext } from './investigations-context'

const STORAGE_KEY = 'footprintx.investigations.v1'

export function InvestigationsProvider({ children }: { children: ReactNode }) {
  const [investigations, setInvestigations] = useState<Investigation[]>(() => {
    const stored = readStorage<Investigation[] | null>(STORAGE_KEY, null)
    if (Array.isArray(stored) && stored.length > 0) {
      return stored
    }
    return SEED_INVESTIGATIONS
  })

  useEffect(() => {
    writeStorage(STORAGE_KEY, investigations)
  }, [investigations])

  const addInvestigation = useCallback((investigation: Investigation) => {
    setInvestigations((current) => [
      investigation,
      ...current.filter((entry) => entry.id !== investigation.id),
    ])
  }, [])

  const getInvestigation = useCallback(
    (id: string) => investigations.find((investigation) => investigation.id === id),
    [investigations],
  )

  const resetDemoData = useCallback(() => {
    setInvestigations(SEED_INVESTIGATIONS)
  }, [])

  const value = useMemo(
    () => ({ investigations, addInvestigation, getInvestigation, resetDemoData }),
    [investigations, addInvestigation, getInvestigation, resetDemoData],
  )

  return <InvestigationsContext.Provider value={value}>{children}</InvestigationsContext.Provider>
}
