import type { DiscoveryResult, InvestigationDepth, IdentifierType, MatchStatus, PlatformKey } from '@/types'
import { SOURCE_META } from '@/data/sources'

export const INVESTIGATION_STAGES = [
  { label: 'Validating identifier', detail: 'Normalising input and checking authorisation policy.' },
  { label: 'Querying connectors', detail: 'Contacting enabled public endpoints in parallel.' },
  { label: 'Correlating profiles', detail: 'Comparing handles, metadata and public identity proofs.' },
  { label: 'Scoring matches', detail: 'Assigning confidence levels and preparing the report.' },
] as const

export interface InvestigationProgress {
  stageIndex: number
  totalStages: number
  label: string
  detail: string
  progress: number
}

interface Candidate {
  platform: PlatformKey
  baseConfidence: number
  note: string
}

const USERNAME_CANDIDATES: Candidate[] = [
  { platform: 'github', baseConfidence: 89, note: 'Public account resolves · repository metadata available.' },
  { platform: 'npm', baseConfidence: 81, note: 'Maintainer handle resolves in the public registry.' },
  { platform: 'reddit', baseConfidence: 77, note: 'Public account resolves · posting history available.' },
  { platform: 'keybase', baseConfidence: 74, note: 'Public identity proofs available for review.' },
  { platform: 'hackernews', baseConfidence: 58, note: 'Username present · limited public activity.' },
  { platform: 'mastodon', baseConfidence: 51, note: 'Account exists on a public instance · display name differs.' },
  { platform: 'bluesky', baseConfidence: 44, note: 'Handle resolves · sparse profile · correlation unverified.' },
]

const EMAIL_CANDIDATES: Candidate[] = [
  { platform: 'gravatar', baseConfidence: 90, note: 'Public Gravatar profile resolves from the email hash.' },
  { platform: 'keybase', baseConfidence: 72, note: 'Public identity proof references the same email domain.' },
  { platform: 'github', baseConfidence: 57, note: 'Handle derived from local-part · no public email match.' },
  { platform: 'npm', baseConfidence: 48, note: 'Maintainer handle matches local-part only.' },
  { platform: 'mastodon', baseConfidence: 39, note: 'Display name similarity only · correlation unverified.' },
]

const PHONE_CANDIDATES: Candidate[] = [
  { platform: 'keybase', baseConfidence: 45, note: 'Public profile references a matching contact number · unverified.' },
  { platform: 'mastodon', baseConfidence: 33, note: 'Bio mentions a matching number · low-confidence match.' },
]

const DEPTH_LIMITS: Record<InvestigationDepth, number> = {
  quick: 3,
  standard: 5,
  deep: 7,
}

const STAGE_DELAYS: Record<InvestigationDepth, number[]> = {
  quick: [280, 620, 380, 260],
  standard: [380, 940, 560, 340],
  deep: [420, 1260, 700, 420],
}

function wait(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Investigation cancelled', 'AbortError'))
      return
    }

    const onAbort = () => {
      window.clearTimeout(timer)
      reject(new DOMException('Investigation cancelled', 'AbortError'))
    }

    const timer = window.setTimeout(() => {
      signal?.removeEventListener('abort', onAbort)
      resolve()
    }, ms)

    signal?.addEventListener('abort', onAbort, { once: true })
  })
}

function hashString(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return Math.abs(hash)
}

function deriveHandle(type: IdentifierType, normalized: string): string | null {
  if (type === 'username') return normalized
  if (type === 'email') {
    return normalized.split('@')[0].replace(/[^a-z0-9]/g, '') || 'profile'
  }
  return null
}

function statusFor(confidence: number): MatchStatus {
  if (confidence >= 78) return 'verified'
  if (confidence >= 45) return 'possible'
  return 'unverified'
}

function buildResults(
  investigationId: string,
  type: IdentifierType,
  normalized: string,
  depth: InvestigationDepth,
  checkedAt: string,
): DiscoveryResult[] {
  const candidates =
    type === 'username' ? USERNAME_CANDIDATES : type === 'email' ? EMAIL_CANDIDATES : PHONE_CANDIDATES
  const limit = DEPTH_LIMITS[depth]
  const handle = deriveHandle(type, normalized)
  const seed = hashString(normalized)

  return candidates.slice(0, limit).map((candidate, index) => {
    const jitter = ((seed >> (index * 3)) % 11) - 5
    const confidence = Math.max(18, Math.min(98, candidate.baseConfidence + jitter))
    const status = statusFor(confidence)
    const platform = candidate.platform

    return {
      id: `${investigationId}-r${index + 1}`,
      platform,
      username: handle,
      profileUrl: handle ? SOURCE_META[platform].profileUrl(handle) : null,
      source: SOURCE_META[platform].source,
      sourceUrl: handle ? SOURCE_META[platform].sourceUrl(handle) : 'https://keybase.io/docs/api/1.0',
      matchStatus: status,
      confidence,
      lastChecked: checkedAt,
      note:
        type === 'phone' && handle === null
          ? `${candidate.note} Matched from a public contact reference; no profile URL was retained.`
          : candidate.note,
      demo: true,
    }
  })
}

export interface RunInvestigationOptions {
  investigationId: string
  type: IdentifierType
  value: string
  normalized: string
  depth: InvestigationDepth
  operator: string
  connectorsQueried: number
  signal?: AbortSignal
  onProgress?: (progress: InvestigationProgress) => void
}

export interface RunInvestigationResult {
  results: DiscoveryResult[]
  durationMs: number
  completedAt: string
}

/**
 * Simulates a complete investigation run for the frontend checkpoint.
 * No network requests are made and no real identities are queried.
 */
export async function runMockInvestigation(options: RunInvestigationOptions): Promise<RunInvestigationResult> {
  const startedAt = Date.now()
  const delays = STAGE_DELAYS[options.depth]
  const total = delays.reduce((sum, delay) => sum + delay, 0)

  let elapsed = 0
  for (let index = 0; index < INVESTIGATION_STAGES.length; index += 1) {
    const stage = INVESTIGATION_STAGES[index]
    options.onProgress?.({
      stageIndex: index,
      totalStages: INVESTIGATION_STAGES.length,
      label: stage.label,
      detail:
        index === 1
          ? `Contacting ${options.connectorsQueried} enabled public endpoints in parallel.`
          : stage.detail,
      progress: Math.round((elapsed / total) * 100),
    })
    await wait(delays[index], options.signal)
    elapsed += delays[index]
  }

  options.onProgress?.({
    stageIndex: INVESTIGATION_STAGES.length,
    totalStages: INVESTIGATION_STAGES.length,
    label: 'Investigation complete',
    detail: 'Normalised results are ready for review.',
    progress: 100,
  })

  const completedAt = new Date().toISOString()
  return {
    results: buildResults(options.investigationId, options.type, options.normalized, options.depth, completedAt),
    durationMs: Date.now() - startedAt,
    completedAt,
  }
}
