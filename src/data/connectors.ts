import type { Connector } from '@/types'

/**
 * Connector catalogue for the demonstration build.
 *
 * These entries describe the public, documented endpoints a production
 * deployment would query. No requests are issued in this checkpoint — all
 * investigation output is synthetic demonstration data.
 */
export const CONNECTORS: Connector[] = [
  {
    id: 'github-users',
    name: 'GitHub REST API',
    platform: 'github',
    category: 'developer',
    description: 'Resolves public user profiles, account age and public repository counts.',
    status: 'operational',
    enabled: true,
    latencyMs: 142,
    rateLimit: '60 req/h unauthenticated',
    auth: 'public',
    docsUrl: 'https://docs.github.com/en/rest/users/users',
  },
  {
    id: 'reddit-public',
    name: 'Reddit Public JSON',
    platform: 'reddit',
    category: 'forum',
    description:
      'Requires authorized OAuth access per Reddit Data API. Unavailable for unauthenticated lookups until credentials are configured.',
    status: 'degraded',
    enabled: true,
    latencyMs: 214,
    rateLimit: 'OAuth required',
    auth: 'public',
    docsUrl: 'https://www.reddit.com/dev/api/',
  },
  {
    id: 'mastodon-lookup',
    name: 'Mastodon Account Lookup',
    platform: 'mastodon',
    category: 'social',
    description:
      'Queries public account lookup on mastodon.social. Limited to this configured instance.',
    status: 'operational',
    enabled: true,
    latencyMs: 1840,
    rateLimit: '300 req / 5 min',
    auth: 'public',
    docsUrl: 'https://docs.joinmastodon.org/methods/accounts/',
  },
  {
    id: 'bluesky-appview',
    name: 'Bluesky AppView',
    platform: 'bluesky',
    category: 'social',
    description:
      'Resolves public AT Protocol profiles and handles. API consistency for nonexistent handles may vary.',
    status: 'operational',
    enabled: true,
    latencyMs: 168,
    rateLimit: '300 req / 5 min',
    auth: 'public',
    docsUrl: 'https://docs.bsky.app/docs/api/app-bsky-actor-get-profile',
  },
  {
    id: 'hackernews-algolia',
    name: 'Hacker News (Algolia)',
    platform: 'hackernews',
    category: 'forum',
    description:
      'Searches public user records. Server errors cannot reliably distinguish missing users from temporary failures.',
    status: 'operational',
    enabled: true,
    latencyMs: 96,
    rateLimit: '10k req/h',
    auth: 'public',
    docsUrl: 'https://hn.algolia.com/api',
  },
  {
    id: 'npm-registry',
    name: 'npm Registry',
    platform: 'npm',
    category: 'developer',
    description:
      'User metadata endpoint appears deprecated; discovery results are provisional.',
    status: 'degraded',
    enabled: true,
    latencyMs: 122,
    rateLimit: 'Fair use',
    auth: 'public',
    docsUrl: 'https://registry.npmjs.org/',
  },
  {
    id: 'keybase-lookup',
    name: 'Keybase Lookup',
    platform: 'keybase',
    category: 'identity',
    description: 'Retrieves public identity proofs and linked social accounts.',
    status: 'operational',
    enabled: true,
    latencyMs: 240,
    rateLimit: 'Fair use',
    auth: 'public',
    docsUrl: 'https://keybase.io/docs/api/1.0',
  },
  {
    id: 'gravatar-hash',
    name: 'Gravatar Profile Lookup',
    platform: 'gravatar',
    category: 'email',
    description: 'Checks whether an email hash resolves to a public Gravatar profile.',
    status: 'operational',
    enabled: true,
    latencyMs: 88,
    rateLimit: 'Fair use',
    auth: 'public',
    docsUrl: 'https://docs.gravatar.com/',
  },
]

export const CONNECTOR_MAP = Object.fromEntries(CONNECTORS.map((connector) => [connector.id, connector]))
