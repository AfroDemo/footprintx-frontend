import type { PlatformKey, PlatformMeta } from '@/types'

export const PLATFORMS: Record<PlatformKey, PlatformMeta> = {
  github: {
    name: 'GitHub',
    color: '#e6edf3',
    category: 'developer',
    kind: 'Code hosting',
  },
  reddit: {
    name: 'Reddit',
    color: '#ff6b45',
    category: 'forum',
    kind: 'Community forum',
  },
  mastodon: {
    name: 'Mastodon',
    color: '#a5b4fc',
    category: 'social',
    kind: 'Fediverse',
  },
  bluesky: {
    name: 'Bluesky',
    color: '#60a5fa',
    category: 'social',
    kind: 'Social network',
  },
  hackernews: {
    name: 'Hacker News',
    color: '#ff9f5a',
    category: 'forum',
    kind: 'Tech forum',
  },
  npm: {
    name: 'npm',
    color: '#fb7185',
    category: 'developer',
    kind: 'Package registry',
  },
  keybase: {
    name: 'Keybase',
    color: '#38bdf8',
    category: 'identity',
    kind: 'Identity proofs',
  },
  gravatar: {
    name: 'Gravatar',
    color: '#4cc3e8',
    category: 'email',
    kind: 'Email profile',
  },
}

export const PLATFORM_LIST = (Object.keys(PLATFORMS) as PlatformKey[]).map((key) => ({
  key,
  ...PLATFORMS[key],
}))

export const CONNECTOR_CATEGORY_LABELS: Record<PlatformMeta['category'], string> = {
  developer: 'Developer',
  social: 'Social',
  forum: 'Forum',
  identity: 'Identity',
  email: 'Email',
}
