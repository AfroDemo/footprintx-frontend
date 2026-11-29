import { siBluesky, siGithub, siGravatar, siKeybase, siMastodon, siNpm, siReddit } from 'simple-icons'
import type { PlatformKey } from '@/types'
import { PLATFORMS } from '@/data/platforms'
import { cn } from '@/utils/cn'

interface BrandIconProps {
  platform: PlatformKey
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const BRAND_PATHS: Partial<Record<PlatformKey, { path: string; title: string }>> = {
  github: siGithub,
  reddit: siReddit,
  mastodon: siMastodon,
  bluesky: siBluesky,
  npm: siNpm,
  keybase: siKeybase,
  gravatar: siGravatar,
}

const SIZES = {
  sm: { box: 'h-6 w-6 rounded-md', icon: 12 },
  md: { box: 'h-8 w-8 rounded-lg', icon: 16 },
  lg: { box: 'h-10 w-10 rounded-lg', icon: 20 },
}

export function BrandIcon({ platform, size = 'md', className }: BrandIconProps) {
  const meta = PLATFORMS[platform]
  const brand = BRAND_PATHS[platform]
  const dimensions = SIZES[size]

  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center justify-center border',
        dimensions.box,
        className,
      )}
      style={{
        backgroundColor: `${meta.color}12`,
        borderColor: `${meta.color}2e`,
        color: meta.color,
      }}
      aria-hidden
    >
      {brand ? (
        <svg viewBox="0 0 24 24" width={dimensions.icon} height={dimensions.icon} fill="currentColor" role="img">
          <title>{brand.title}</title>
          <path d={brand.path} />
        </svg>
      ) : (
        <span className="font-mono text-[11px] font-bold leading-none">Y</span>
      )}
    </span>
  )
}
