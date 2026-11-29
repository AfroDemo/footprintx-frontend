import { useId } from 'react'
import { Activity, TrendingDown, TrendingUp } from 'lucide-react'
import type { ActivityPoint } from '@/types'
import { formatDate } from '@/utils/format'
import { cn } from '@/utils/cn'

interface ActivityChartProps {
  data: ActivityPoint[]
  className?: string
}

function smoothPath(points: Array<[number, number]>): string {
  return points.reduce((path, [x, y], index, all) => {
    if (index === 0) return `M${x.toFixed(1)},${y.toFixed(1)}`
    const [previousX, previousY] = all[index - 1]
    const controlX = (previousX + x) / 2
    return `${path} C${controlX.toFixed(1)},${previousY.toFixed(1)} ${controlX.toFixed(1)},${y.toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`
  }, '')
}

export function ActivityChart({ data, className }: ActivityChartProps) {
  const gradientId = useId().replace(/:/g, '')
  const width = 620
  const height = 168
  const padding = { top: 12, right: 10, bottom: 26, left: 30 }
  const plotWidth = width - padding.left - padding.right
  const plotHeight = height - padding.top - padding.bottom

  const profiles = data.map((point) => point.profiles)
  const investigations = data.map((point) => point.investigations)
  const maxProfiles = Math.max(1, ...profiles) * 1.15
  const maxInvestigations = Math.max(1, ...investigations) * 1.4

  const xFor = (index: number) => padding.left + (index / Math.max(1, data.length - 1)) * plotWidth
  const yFor = (value: number, max: number) => padding.top + (1 - value / max) * plotHeight

  const profilePoints = profiles.map((value, index) => [xFor(index), yFor(value, maxProfiles)] as [number, number])
  const investigationPoints = investigations.map(
    (value, index) => [xFor(index), yFor(value, maxInvestigations)] as [number, number],
  )

  const profileLine = smoothPath(profilePoints)
  const investigationLine = smoothPath(investigationPoints)
  const baselineY = padding.top + plotHeight
  const area = `${profileLine} L${xFor(profiles.length - 1).toFixed(1)},${baselineY.toFixed(1)} L${xFor(0).toFixed(1)},${baselineY.toFixed(1)} Z`

  const totalProfiles = profiles.reduce((sum, value) => sum + value, 0)
  const totalInvestigations = investigations.reduce((sum, value) => sum + value, 0)

  const midpoint = Math.floor((data.length - 1) / 2)
  const recentProfiles = profiles.slice(-7).reduce((sum, value) => sum + value, 0)
  const previousProfiles = profiles.slice(0, 7).reduce((sum, value) => sum + value, 0)
  const trend =
    previousProfiles === 0 ? null : Math.round(((recentProfiles - previousProfiles) / previousProfiles) * 100)
  const TrendIcon = trend !== null && trend < 0 ? TrendingDown : TrendingUp

  const gridLines = [0, 0.33, 0.66, 1]
  const labelIndexes = [0, midpoint, data.length - 1].filter(
    (value, index, all) => all.indexOf(value) === index,
  )

  if (data.length === 0) {
    return (
      <div className={cn('panel flex min-h-[260px] items-center justify-center p-6', className)}>
        <p className="text-[11px] text-slate-500">No activity is available for this window.</p>
      </div>
    )
  }

  return (
    <div className={cn('panel overflow-hidden', className)}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line-soft px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <Activity className="h-3.5 w-3.5 text-accent" aria-hidden />
            <h2 className="text-[13px] font-semibold text-slate-100">Discovery activity</h2>
          </div>
          <p className="mt-1 text-[11px] text-slate-500">
            Synthetic 14-day series · {totalProfiles} profiles across {totalInvestigations} investigations
          </p>
        </div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden />
            Profiles
          </span>
          <span className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <span className="h-1.5 w-1.5 rounded-full bg-teal" aria-hidden />
            Investigations
          </span>
          <span className={cn(
            'flex items-center gap-1 rounded-md border',
            trend !== null && trend >= 0 ? 'border-verified/20 bg-verified/10 text-emerald-300' : 'border-line bg-ink-800 text-slate-400',
            'sm:inline-flex',
          )}>
            <TrendIcon className="h-2.5 w-2.5" aria-hidden />
            {trend !== null ? `${trend >= 0 ? '+' : ''}${trend}%` : '—'}
          </span>
        </div>
      </div>

      <div className="px-3 pb-2 pt-4 sm:px-5">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[168px] w-full"
          role="img"
          aria-label={`Synthetic discovery activity over the last 14 days: ${totalProfiles} profiles and ${totalInvestigations} investigations.`}
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
          </defs>

          {gridLines.map((ratio) => {
            const y = padding.top + ratio * plotHeight
            const value = Math.round(maxProfiles * (1 - ratio))
            return (
              <g key={ratio}>
                <line
                  x1={padding.left}
                  x2={width - padding.right}
                  y1={y}
                  y2={y}
                  stroke="#1a2b43"
                  strokeWidth="1"
                  strokeDasharray={ratio === 1 ? undefined : '3 5'}
                  opacity={ratio === 1 ? 0.9 : 0.55}
                />
                <text x={4} y={y + 3} fill="#475569" fontSize="8" fontFamily="JetBrains Mono Variable, monospace">
                  {value}
                </text>
              </g>
            )
          })}

          <path d={area} fill={`url(#${gradientId})`} />
          <path
            d={profileLine}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d={investigationLine}
            fill="none"
            stroke="#2dd4bf"
            strokeWidth="1.5"
            strokeDasharray="4 4"
            strokeLinecap="round"
            opacity="0.85"
          />

          {profilePoints.map(([x, y], index) => (
            <g key={`profile-${index}`}>
              <circle cx={x} cy={y} r="6" fill="transparent">
                <title>
                  {formatDate(data[index].date)} · {profiles[index]} profiles ·{' '}
                  {investigations[index]} investigations
                </title>
              </circle>
              <circle
                cx={x}
                cy={y}
                r={index === profilePoints.length - 1 ? 2.6 : 1.8}
                fill="#040910"
                stroke="#22d3ee"
                strokeWidth="1.4"
              />
            </g>
          ))}

          {labelIndexes.map((index) => (
            <text
              key={`label-${index}`}
              x={xFor(index)}
              y={height - 7}
              fill="#475569"
              fontSize="8"
              textAnchor={index === 0 ? 'start' : index === data.length - 1 ? 'end' : 'middle'}
              fontFamily="JetBrains Mono Variable, monospace"
            >
              {formatDate(data[index].date).slice(0, 6)}
            </text>
          ))}
        </svg>
      </div>
    </div>
  )
}
