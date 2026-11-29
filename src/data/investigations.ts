import type {
  DiscoveryResult,
  IdentifierType,
  Investigation,
  InvestigationDepth,
  MatchStatus,
  PlatformKey,
} from '@/types'
import { SOURCE_META } from '@/data/sources'

type ResultSeed = [platform: PlatformKey, handle: string, status: MatchStatus, confidence: number, note?: string]

function makeResults(prefix: string, checkedAt: string, seeds: ResultSeed[]): DiscoveryResult[] {
  return seeds.map(([platform, handle, status, confidence, note], index) => ({
    id: `${prefix}-r${index + 1}`,
    platform,
    username: handle,
    profileUrl: SOURCE_META[platform].profileUrl(handle),
    source: SOURCE_META[platform].source,
    sourceUrl: SOURCE_META[platform].sourceUrl(handle),
    matchStatus: status,
    confidence,
    lastChecked: checkedAt,
    note,
    demo: true,
  }))
}

/**
 * Synthetic seed dataset. Handles, names and profiles are fictional and exist
 * only to demonstrate the investigation workflow. Every record is flagged
 * `demo: true` and surfaced with a synthetic-data notice in the interface.
 */
interface ArchiveSeed {
  id: string
  type: IdentifierType
  value: string
  normalized: string
  createdAt: string
  durationMs: number
  depth: InvestigationDepth
  operator: string
  seeds: ResultSeed[]
}

const ARCHIVED_SEEDS: ArchiveSeed[] = [
  {
    id: 'FX-2026-0141',
    type: 'username',
    value: 'helix_ops',
    normalized: 'helix_ops',
    createdAt: '2026-11-23T10:12:04.300Z',
    durationMs: 4610,
    depth: 'standard',
    operator: 'J. Okafor',
    seeds: [
      ['github', 'helix_ops', 'verified', 91, 'Account created 2020 · 28 public repositories · consistent metadata.'],
      ['npm', 'helix_ops', 'verified', 84, 'Maintainer profile with 3 public packages.'],
      ['reddit', 'helix_ops', 'possible', 58, 'Username present · display name differs.'],
      ['keybase', 'helix_ops', 'possible', 49, 'Public proofs do not reference the other profiles.'],
    ],
  },
  {
    id: 'FX-2026-0140',
    type: 'email',
    value: 'd.nakamura@proton.me',
    normalized: 'd.nakamura@proton.me',
    createdAt: '2026-11-22T16:40:51.800Z',
    durationMs: 4930,
    depth: 'standard',
    operator: 'A. Mercer',
    seeds: [
      ['gravatar', 'dnakamura', 'verified', 90, 'Public Gravatar profile resolves from the email hash.'],
      ['keybase', 'dnakamura', 'possible', 62, 'Public identity proof lists the same email domain.'],
      ['github', 'dnakamura', 'possible', 47, 'Handle derived from local-part only.'],
    ],
  },
  {
    id: 'FX-2026-0139',
    type: 'username',
    value: 'bytewarden',
    normalized: 'bytewarden',
    createdAt: '2026-11-21T09:05:18.100Z',
    durationMs: 5870,
    depth: 'deep',
    operator: 'A. Mercer',
    seeds: [
      ['github', 'bytewarden', 'verified', 94, 'Account created 2015 · 76 public repositories · profile links a personal site.'],
      ['npm', 'bytewarden', 'verified', 87, 'Maintainer of 12 public packages · author metadata consistent.'],
      ['hackernews', 'bytewarden', 'possible', 61, 'Username present · limited public activity.'],
      ['reddit', 'bytewarden', 'possible', 52, 'Account exists · display name differs.'],
      ['bluesky', 'bytewarden', 'unverified', 34, 'Handle resolves · profile is empty.'],
    ],
  },
  {
    id: 'FX-2026-0138',
    type: 'phone',
    value: '+44 7700 900123',
    normalized: '+447700900123',
    createdAt: '2026-11-20T13:27:39.400Z',
    durationMs: 4400,
    depth: 'standard',
    operator: 'J. Okafor',
    seeds: [
      ['keybase', 'sokafor', 'possible', 41, 'Public profile references a matching contact number · unverified.'],
    ],
  },
  {
    id: 'FX-2026-0137',
    type: 'username',
    value: 'lumenquery',
    normalized: 'lumenquery',
    createdAt: '2026-11-19T15:02:11.600Z',
    durationMs: 4520,
    depth: 'standard',
    operator: 'A. Mercer',
    seeds: [
      ['reddit', 'lumenquery', 'verified', 80, 'Account active since 2018 · public posting history available.'],
      ['github', 'lumenquery', 'possible', 66, 'Handle matches · no cross-signal found.'],
      ['mastodon', 'lumenquery', 'possible', 43, 'Account exists on a public instance · display name differs.'],
    ],
  },
  {
    id: 'FX-2026-0136',
    type: 'email',
    value: 's.okafor@example.org',
    normalized: 's.okafor@example.org',
    createdAt: '2026-11-18T11:48:26.900Z',
    durationMs: 5090,
    depth: 'standard',
    operator: 'J. Okafor',
    seeds: [
      ['gravatar', 'sokafor', 'verified', 89, 'Public Gravatar profile resolves from the email hash.'],
      ['github', 'sokafor', 'possible', 55, 'Handle derived from local-part only.'],
      ['keybase', 'sokafor', 'possible', 48, 'Identity proofs do not reference this address.'],
      ['npm', 'sokafor', 'unverified', 41, 'Maintainer handle matches local-part only.'],
    ],
  },
  {
    id: 'FX-2026-0135',
    type: 'username',
    value: 'quietvector',
    normalized: 'quietvector',
    createdAt: '2026-11-16T08:33:47.200Z',
    durationMs: 4110,
    depth: 'quick',
    operator: 'A. Mercer',
    seeds: [
      ['github', 'quietvector', 'verified', 85, 'Account created 2021 · 9 public repositories.'],
      ['hackernews', 'quietvector', 'possible', 53, 'Username present · sparse public activity.'],
    ],
  },
]

const ARCHIVED_INVESTIGATIONS: Investigation[] = ARCHIVED_SEEDS.map((seed) => {
  const completedAt = new Date(new Date(seed.createdAt).getTime() + seed.durationMs).toISOString()
  const results = makeResults(seed.id.slice(-4), completedAt, seed.seeds)
  const verified = results.filter((result) => result.matchStatus === 'verified').length
  const possible = results.filter((result) => result.matchStatus === 'possible').length

  return {
    id: seed.id,
    identifier: { type: seed.type, value: seed.value, normalized: seed.normalized },
    status: 'completed',
    createdAt: seed.createdAt,
    completedAt,
    durationMs: seed.durationMs,
    depth: seed.depth,
    operator: seed.operator,
    connectorsQueried: 8,
    connectorsFailed: 0,
    summary: `${verified} verified public ${verified === 1 ? 'profile' : 'profiles'} and ${possible} possible ${
      possible === 1 ? 'match' : 'matches'
    }. Cross-platform identity correlation remains unconfirmed.`,
    demo: true,
    results,
  }
})

export const SEED_INVESTIGATIONS: Investigation[] = [
  {
    id: 'FX-2026-0148',
    identifier: { type: 'username', value: 'novasec', normalized: 'novasec' },
    status: 'completed',
    createdAt: '2026-11-29T16:41:08.200Z',
    completedAt: '2026-11-29T16:41:12.480Z',
    durationMs: 4280,
    depth: 'standard',
    operator: 'A. Mercer',
    connectorsQueried: 8,
    connectorsFailed: 0,
    summary:
      'Four confirmed public profiles and three possible matches. Cross-platform identity correlation remains unconfirmed.',
    demo: true,
    results: makeResults('0148', '2026-11-29T16:41:12.480Z', [
      ['github', 'novasec', 'verified', 96, 'Account created 2019 · 41 public repositories · profile display name matches.'],
      ['npm', 'novasec', 'verified', 91, 'Maintainer profile with 6 public packages · consistent author metadata.'],
      ['reddit', 'novasec', 'verified', 84, 'Account active since 2017 · public comment history available.'],
      ['keybase', 'novasec', 'verified', 88, 'Public identity proofs link GitHub and a personal domain.'],
      ['hackernews', 'novasec', 'possible', 63, 'Username present · account created 2021 · no cross-signal found.'],
      ['mastodon', 'novasec', 'possible', 47, 'Account exists on mastodon.social · display name differs.'],
      ['bluesky', 'novasec', 'possible', 42, 'Handle resolves · sparse profile · correlation unverified.'],
    ]),
  },
  {
    id: 'FX-2026-0147',
    identifier: { type: 'email', value: 'a.moreau@proton.me', normalized: 'a.moreau@proton.me' },
    status: 'completed',
    createdAt: '2026-11-29T09:14:02.000Z',
    completedAt: '2026-11-29T09:14:07.140Z',
    durationMs: 5140,
    depth: 'standard',
    operator: 'A. Mercer',
    connectorsQueried: 8,
    connectorsFailed: 0,
    summary: 'Two confirmed public profiles derived from the email hash, plus three low-confidence handle matches.',
    demo: true,
    results: makeResults('0147', '2026-11-29T09:14:07.140Z', [
      ['gravatar', 'a.moreau', 'verified', 94, 'Public Gravatar profile resolves from the email hash · profile is visible.'],
      ['keybase', 'amoreau', 'verified', 81, 'Public identity proof lists the same email domain.'],
      ['github', 'amoreau', 'possible', 58, 'Handle derived from local-part · no public email match available.'],
      ['npm', 'amoreau', 'possible', 44, 'Maintainer handle matches local-part only.'],
      ['mastodon', 'amoreau', 'possible', 36, 'Display name similarity only · correlation unverified.'],
    ]),
  },
  {
    id: 'FX-2026-0146',
    identifier: { type: 'phone', value: '+33 6 12 34 56 78', normalized: '+33612345678' },
    status: 'partial',
    createdAt: '2026-11-28T14:02:31.100Z',
    completedAt: '2026-11-28T14:02:36.020Z',
    durationMs: 4920,
    depth: 'deep',
    operator: 'A. Mercer',
    connectorsQueried: 8,
    connectorsFailed: 1,
    summary:
      'Limited public exposure. Two possible references require manual verification; no confirmed profile was identified.',
    demo: true,
    results: makeResults('0146', '2026-11-28T14:02:36.020Z', [
      ['keybase', 'amoreau', 'possible', 46, 'Public profile references a matching contact number · unverified.'],
      ['mastodon', 'amoreau', 'possible', 31, 'Bio mentions a matching number · low-confidence match.'],
    ]),
  },
  {
    id: 'FX-2026-0145',
    identifier: { type: 'username', value: 'kernelpanic', normalized: 'kernelpanic' },
    status: 'partial',
    createdAt: '2026-11-27T11:24:55.400Z',
    completedAt: '2026-11-27T11:25:01.720Z',
    durationMs: 6320,
    depth: 'deep',
    operator: 'J. Okafor',
    connectorsQueried: 8,
    connectorsFailed: 1,
    summary: 'Three confirmed profiles. Mastodon lookup timed out and was retried once before being marked partial.',
    demo: true,
    results: makeResults('0145', '2026-11-27T11:25:01.720Z', [
      ['github', 'kernelpanic', 'verified', 93, 'Account created 2016 · 112 public repositories · consistent profile metadata.'],
      ['reddit', 'kernelpanic', 'verified', 87, 'Account active since 2014 · substantial public posting history.'],
      ['hackernews', 'kernelpanic', 'verified', 76, 'Account resolves · public submission history matches identifier.'],
      ['mastodon', 'kernelpanic', 'possible', 54, 'Instance lookup succeeded on retry · display name differs.'],
      ['npm', 'kernelpanic', 'possible', 49, 'Handle exists · no packages published · low signal.'],
      ['bluesky', 'kernelpanic', 'possible', 38, 'Handle resolves · profile created recently · unverified.'],
    ]),
  },
  {
    id: 'FX-2026-0144',
    identifier: { type: 'email', value: 'j.rivera@fastmail.com', normalized: 'j.rivera@fastmail.com' },
    status: 'completed',
    createdAt: '2026-11-26T18:38:12.900Z',
    completedAt: '2026-11-26T18:38:18.110Z',
    durationMs: 5210,
    depth: 'standard',
    operator: 'J. Okafor',
    connectorsQueried: 8,
    connectorsFailed: 0,
    summary: 'One confirmed public profile and three handle matches requiring manual review.',
    demo: true,
    results: makeResults('0144', '2026-11-26T18:38:18.110Z', [
      ['gravatar', 'jrivera', 'verified', 92, 'Public Gravatar profile resolves from the email hash.'],
      ['github', 'jrivera', 'possible', 61, 'Handle matches local-part · account has no public email.'],
      ['keybase', 'jrivera', 'unverified', 43, 'Handle exists · identity proofs do not reference this address.'],
      ['npm', 'jrivera', 'possible', 39, 'Maintainer handle matches local-part only.'],
    ]),
  },
  {
    id: 'FX-2026-0143',
    identifier: { type: 'username', value: 'sable_ops', normalized: 'sable_ops' },
    status: 'failed',
    createdAt: '2026-11-25T08:10:44.200Z',
    completedAt: '2026-11-25T08:10:52.340Z',
    durationMs: 8140,
    depth: 'standard',
    operator: 'A. Mercer',
    connectorsQueried: 8,
    connectorsFailed: 8,
    summary: 'All connectors failed: upstream egress proxy returned 502. No data was retained.',
    demo: true,
    results: [],
  },
  {
    id: 'FX-2026-0142',
    identifier: { type: 'username', value: 'orbitalfox', normalized: 'orbitalfox' },
    status: 'completed',
    createdAt: '2026-11-24T15:53:20.100Z',
    completedAt: '2026-11-24T15:53:25.560Z',
    durationMs: 5460,
    depth: 'standard',
    operator: 'A. Mercer',
    connectorsQueried: 8,
    connectorsFailed: 0,
    summary: 'Four confirmed public profiles with consistent metadata across developer platforms.',
    demo: true,
    results: makeResults('0142', '2026-11-24T15:53:25.560Z', [
      ['github', 'orbitalfox', 'verified', 95, 'Account created 2018 · 63 public repositories · profile metadata consistent.'],
      ['npm', 'orbitalfox', 'verified', 88, 'Maintainer of 9 public packages · links to GitHub profile.'],
      ['reddit', 'orbitalfox', 'verified', 82, 'Account active since 2016 · public posting history available.'],
      ['keybase', 'orbitalfox', 'verified', 86, 'Public proofs link GitHub and a personal domain.'],
      ['mastodon', 'orbitalfox', 'possible', 68, 'Account exists on a public instance · profile links a personal site.'],
      ['hackernews', 'orbitalfox', 'possible', 57, 'Username present · sparse public activity.'],
      ['bluesky', 'orbitalfox', 'possible', 45, 'Handle resolves · no cross-signal found.'],
    ]),
  },
  ...ARCHIVED_INVESTIGATIONS,
]
