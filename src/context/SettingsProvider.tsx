import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { readStorage, writeStorage } from '@/services/storage'
import type { AppSettings } from '@/types'
import { DEFAULT_SETTINGS, SettingsContext } from './settings-context'

const STORAGE_KEY = 'footprintx.settings.v1'
const CURRENT_SETTINGS_VERSION = 3

// Maps legacy connector IDs to canonical backend IDs.
const CONNECTOR_ID_MIGRATION: Record<string, string> = {
  'github-users': 'github',
  'keybase-lookup': 'keybase',
  'mastodon-lookup': 'mastodon',
  'bluesky-appview': 'bluesky',
  'hackernews-algolia': 'hackernews',
  'npm-registry': 'npm',
  'reddit-public': 'reddit',
  'gravatar-hash': 'gravatar',
}

function migrateConnectorIds(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => {
      if (typeof item === 'string') {
        return CONNECTOR_ID_MIGRATION[item] ?? item
      }
      return migrateConnectorIds(item)
    })
  }
  if (value && typeof value === 'object') {
    const result: Record<string, unknown> = {}
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      const migratedKey = CONNECTOR_ID_MIGRATION[key] ?? key
      result[migratedKey] = migrateConnectorIds(val)
    }
    return result
  }
  return value
}

function loadSettings(): AppSettings {
  const stored = readStorage<Partial<AppSettings> | null>(STORAGE_KEY, null)
  if (!stored) return DEFAULT_SETTINGS
  
  const storedVersion = stored.settingsVersion ?? 1
  
  // Start with a fresh object, not a mutated stored reference
  const migrated: Partial<AppSettings> = {
    ...migrateConnectorIds(stored) as Partial<AppSettings>,
  }
  
  // Version-based migration: if stored version < 2, force defaults to github + bluesky
  if (storedVersion < 2) {
    migrated.defaultSelectedConnectors = ['github', 'bluesky']
  }
  
  // Version-based migration: if stored version < 3, add enabledConnectors with all connectors
  if (storedVersion < 3) {
    migrated.enabledConnectors = [...DEFAULT_SETTINGS.enabledConnectors]
  }
  
  // Safety: if enabledConnectors is missing or empty, populate with all defaults
  if (!migrated.enabledConnectors || migrated.enabledConnectors.length === 0) {
    migrated.enabledConnectors = [...DEFAULT_SETTINGS.enabledConnectors]
  }
  
  // Explicit merge: defaults first, then migrated (overrides defaults), then version stamp
  return {
    ...DEFAULT_SETTINGS,
    ...migrated,
    settingsVersion: CURRENT_SETTINGS_VERSION,
    // connectorOverrides needs special handling to merge, not replace
    connectorOverrides: { 
      ...DEFAULT_SETTINGS.connectorOverrides, 
      ...(migrated.connectorOverrides ?? {}) 
    },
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
