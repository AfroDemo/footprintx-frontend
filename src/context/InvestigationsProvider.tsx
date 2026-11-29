import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { readStorage, writeStorage } from '@/services/storage'
import type { Investigation } from '@/types'
import { InvestigationsContext } from './investigations-context'

const STORAGE_KEY = 'footprintx.investigations.v1'

export function InvestigationsProvider({ children }: { children: ReactNode }) {
  const [investigations, setInvestigations] = useState<Investigation[]>(() => {
    const stored = readStorage<Investigation[] | null>(STORAGE_KEY, null)
    return stored ? [...stored] : []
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

  const value = useMemo(
    () => ({ investigations, addInvestigation, getInvestigation }),
    [investigations, addInvestigation, getInvestigation],
  )

  return <InvestigationsContext.Provider value={value}>{children}</InvestigationsContext.Provider>
}
