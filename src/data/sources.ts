import type { PlatformKey } from '@/types'

export interface SourceMeta {
  source: string
  sourceUrl: (handle: string) => string
  profileUrl: (handle: string) => string
}

/**
 * Public, documented endpoints modelled by each connector. These URLs are
 * attribution references only — this build issues no outbound requests.
 */
export const SOURCE_META: Record<PlatformKey, SourceMeta> = {
  github: {
    source: 'GitHub REST API',
    sourceUrl: (handle) => `https://api.github.com/users/${handle}`,
    profileUrl: (handle) => `https://github.com/${handle}`,
  },
  reddit: {
    source: 'Reddit Public JSON',
    sourceUrl: (handle) => `https://www.reddit.com/user/${handle}/about.json`,
    profileUrl: (handle) => `https://www.reddit.com/user/${handle}`,
  },
  mastodon: {
    source: 'Mastodon Account Lookup',
    sourceUrl: (handle) => `https://mastodon.social/api/v1/accounts/lookup?acct=${handle}`,
    profileUrl: (handle) => `https://mastodon.social/@${handle}`,
  },
  bluesky: {
    source: 'Bluesky AppView',
    sourceUrl: (handle) =>
      `https://public.api.bsky.app/xrpc/app.bsky.actor.getProfile?actor=${handle}.bsky.social`,
    profileUrl: (handle) => `https://bsky.app/profile/${handle}.bsky.social`,
  },
  hackernews: {
    source: 'Hacker News (Algolia)',
    sourceUrl: (handle) => `https://hn.algolia.com/api/v1/users/${handle}`,
    profileUrl: (handle) => `https://news.ycombinator.com/user?id=${handle}`,
  },
  npm: {
    source: 'npm Registry',
    sourceUrl: (handle) => `https://registry.npmjs.org/-/user/org.couchdb.user:${handle}`,
    profileUrl: (handle) => `https://www.npmjs.com/~${handle}`,
  },
  keybase: {
    source: 'Keybase Lookup',
    sourceUrl: (handle) => `https://keybase.io/_/api/1.0/user/lookup.json?username=${handle}`,
    profileUrl: (handle) => `https://keybase.io/${handle}`,
  },
  gravatar: {
    source: 'Gravatar Profile Lookup',
    sourceUrl: (handle) => `https://gravatar.com/${handle}.json`,
    profileUrl: (handle) => `https://gravatar.com/${handle}`,
  },
}
