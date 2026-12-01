import { createContext, useContext } from 'react'
import type { AppSettings } from '@/types'

export const DEFAULT_SETTINGS: AppSettings = {
  retentionDays: 90,
  autoPurge: false,
  defaultDepth: 'standard',
  showSyntheticBadges: true,
  connectorOverrides: {},
  defaultSelectedConnectors: ['github', 'bluesky'],
  enabledConnectors: ['github', 'reddit', 'mastodon', 'bluesky', 'hackernews', 'npm', 'keybase', 'gravatar'],
  settingsVersion: 3,
}

export interface SettingsContextValue {
  settings: AppSettings
  updateSettings: (patch: Partial<AppSettings>) => void
  toggleConnector: (connectorId: string, enabled: boolean) => void
  toggleConnectorEnabled: (connectorId: string) => void
  resetSettings: () => void
}

export const SettingsContext = createContext<SettingsContextValue | null>(null)

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider')
  }
  return context
}
