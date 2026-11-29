import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { readStorage, writeStorage } from '@/services/storage'
import type { AppSettings } from '@/types'
import { DEFAULT_SETTINGS, SettingsContext } from './settings-context'

const STORAGE_KEY = 'footprintx.settings.v1'

function loadSettings(): AppSettings {
  const stored = readStorage<Partial<AppSettings> | null>(STORAGE_KEY, null)
  if (!stored) return DEFAULT_SETTINGS
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    connectorOverrides: { ...DEFAULT_SETTINGS.connectorOverrides, ...stored.connectorOverrides },
  }
}

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(loadSettings)

  useEffect(() => {
    writeStorage(STORAGE_KEY, settings)
  }, [settings])

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((current) => ({ ...current, ...patch }))
  }, [])

  const toggleConnector = useCallback((connectorId: string, enabled: boolean) => {
    setSettings((current) => ({
      ...current,
      connectorOverrides: { ...current.connectorOverrides, [connectorId]: enabled },
    }))
  }, [])

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
  }, [])

  const value = useMemo(
    () => ({ settings, updateSettings, toggleConnector, resetSettings }),
    [settings, updateSettings, toggleConnector, resetSettings],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
