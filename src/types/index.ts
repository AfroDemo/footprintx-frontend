export const IDENTIFIER_TYPES = ['username', 'email', 'phone'] as const
export type IdentifierType = (typeof IDENTIFIER_TYPES)[number]

export const PLATFORM_KEYS = [
  'github',
  'reddit',
  'mastodon',
  'bluesky',
  'hackernews',
  'npm',
  'keybase',
  'gravatar',
] as const
export type PlatformKey = (typeof PLATFORM_KEYS)[number]

export const DISCOVERY_STATUSES = ['found', 'not-found', 'error'] as const
export type DiscoveryStatus = (typeof DISCOVERY_STATUSES)[number]

export const SOURCE_VERIFICATION_STATUSES = ['verified', 'unverified'] as const
export type SourceVerificationStatus = (typeof SOURCE_VERIFICATION_STATUSES)[number]

export const IDENTITY_CONFIDENCES = ['low', 'medium', 'high'] as const
export type IdentityConfidence = (typeof IDENTITY_CONFIDENCES)[number]

export const INVESTIGATION_STATUSES = ['running', 'completed', 'completed_with_errors', 'failed'] as const
export type InvestigationStatus = (typeof INVESTIGATION_STATUSES)[number]

export type InvestigationDepth = 'quick' | 'standard' | 'deep'
export type ConnectorStatus = 'operational' | 'degraded' | 'offline'
export type ConnectorCategory = 'developer' | 'social' | 'forum' | 'identity' | 'email'
export type ConfidenceLevel = 'high' | 'medium' | 'low'

export interface Identifier {
  type: IdentifierType
  value: string
  normalized: string
}

export interface DiscoveryResult {
  id: string
  platform: PlatformKey
  username: string | null
  profileUrl: string | null
  source: string
  sourceUrl: string
  discoveryMethod: string
  discoveryStatus: DiscoveryStatus
  sourceVerificationStatus: SourceVerificationStatus
  identityConfidence: IdentityConfidence
  confidence: number
  lastChecked: string
  verificationStatus: string
  note?: string
}

export interface Investigation {
  id: string
  identifier: Identifier
  status: InvestigationStatus
  createdAt: string
  completedAt?: string
  durationMs: number
  depth: InvestigationDepth
  operator: string
  connectorsQueried: number
  connectorsFailed: number
  connectorsSelected?: string[]
  results: DiscoveryResult[]
  summary?: string
}

export interface InvestigationListItem {
  id: string
  identifier: Identifier
  status: InvestigationStatus
  depth: InvestigationDepth
  connectorsQueried: number
  connectorsFailed: number
  connectorsSelected?: string[]
  resultsCount: number
  foundCount: number
  notFoundCount: number
  errorCount: number
  averageConfidence: number | null
  totalConfidence: number
  createdAt: string
  durationMs: number | null
}

export interface Connector {
  id: string
  name: string
  platform: PlatformKey
  category: ConnectorCategory
  description: string
  status: ConnectorStatus
  enabled: boolean
  latencyMs: number
  rateLimit: string
  auth: 'public' | 'api-key'
  docsUrl: string
}

export interface PlatformMeta {
  name: string
  color: string
  category: ConnectorCategory
  kind: string
}

export interface ActivityPoint {
  date: string
  investigations: number
  profiles: number
}

export interface AppSettings {
  retentionDays: number
  autoPurge: boolean
  defaultDepth: InvestigationDepth
  showSyntheticBadges: boolean
  connectorOverrides: Record<string, boolean>
  defaultSelectedConnectors: string[]
  enabledConnectors: string[]
  settingsVersion: number
}

export interface InvestigationDraft {
  type: IdentifierType
  value: string
  depth: InvestigationDepth
}

export interface DashboardStats {
  totalInvestigations: number
  profilesDiscovered: number
  foundMatches: number
  averageConfidence: number | null
  successRate: number
  partialCoverageRate: number
}

export interface ToastMessage {
  id: string
  title: string
  description?: string
  variant: 'success' | 'info' | 'warning' | 'error'
}
