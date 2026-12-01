import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { writeStorage } from '@/services/storage'
import type { AppSettings } from '@/types'
import { DEFAULT_SETTINGS, SettingsContext } from './settings-context'

const STORAGE_KEY = 'footprintx.settings.v1'
const CURRENT_SETTINGS_VERSION = 3

function loadSettings(): AppSettings {
  const ALL_ENABLED = ['github', 'reddit', 'mastodon', 'bluesky', 'hackernews', 'npm', 'keybase', 'gravatar']
  
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    
    const stored = JSON.parse(raw) as Partial<AppSettings>
    
    // Start with defaults
    const result: AppSettings = { ...DEFAULT_SETTINGS }
    
    // Merge stored values, but don't let empty arrays overwrite defaults
    for (const [key, value] of Object.entries(stored)) {
      if (key === 'enabledConnectors' && Array.isArray(value) && value.length === 0) {
        continue // skip empty enabledConnectors, keep defaults
      }
      if (key === 'defaultSelectedConnectors' && Array.isArray(value) && value.length === 0) {
        continue // skip empty defaults, keep defaults
      }
      ;(result as Record<string, unknown>)[key] = value
    }
    
    // Ensure enabledConnectors has all connectors (fixes stale/missing state)
    if (!result.enabledConnectors || result.enabledConnectors.length === 0) {
      result.enabledConnectors = [...ALL_ENABLED]
    }
    
    // Ensure defaultSelectedConnectors has at least the standard defaults
    if (!result.defaultSelectedConnectors || result.defaultSelectedConnectors.length === 0) {
      result.defaultSelectedConnectors = ['github', 'bluesky']
    }
    
    // Stamp version and persist immediately
    result.settingsVersion = CURRENT_SETTINGS_VERSION
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(result))
    
    return result
  } catch {
    return DEFAULT_SETTINGS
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

  const toggleConnectorEnabled = useCallback((connectorId: string) => {
    setSettings((current) => {
      const isEnabled = current.enabledConnectors.includes(connectorId)
      const updatedEnabled = isEnabled
        ? current.enabledConnectors.filter((id) => id !== connectorId)
        : [...current.enabledConnectors, connectorId]
      // If disabling a connector that's in defaultSelectedConnectors, remove it from defaults too
      const updatedDefaults = isEnabled
        ? current.defaultSelectedConnectors.filter((id) => id !== connectorId)
        : current.defaultSelectedConnectors
      return {
        ...current,
        enabledConnectors: updatedEnabled,
        defaultSelectedConnectors: updatedDefaults,
      }
    })
  }, [])

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS)
  }, [])

  const value = useMemo(
    () => ({ settings, updateSettings, toggleConnector, toggleConnectorEnabled, resetSettings }),
    [settings, updateSettings, toggleConnector, toggleConnectorEnabled, resetSettings],
  )

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
}
