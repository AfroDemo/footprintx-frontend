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

export const MATCH_STATUSES = ['verified', 'possible', 'unverified'] as const
export type MatchStatus = (typeof MATCH_STATUSES)[number]

export const INVESTIGATION_STATUSES = ['running', 'completed', 'partial', 'failed'] as const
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
  matchStatus: MatchStatus
  confidence: number
  lastChecked: string
  note?: string
  /** All records in this build are synthetic demonstration data. */
  demo: true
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
  results: DiscoveryResult[]
  summary?: string
  demo: true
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
}

export interface InvestigationDraft {
  type: IdentifierType
  value: string
  depth: InvestigationDepth
}

export interface DashboardStats {
  totalInvestigations: number
  profilesDiscovered: number
  verifiedMatches: number
  possibleMatches: number
  averageConfidence: number
  successRate: number
}

export interface ToastMessage {
  id: string
  title: string
  description?: string
  variant: 'success' | 'info' | 'warning' | 'error'
}
