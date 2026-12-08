import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { useElementSize } from '@/shared/hooks/use-element-size'
import { cn } from '@/shared/lib/cn'

import { Icon } from './icon'
import { Skeleton } from './skeleton'

export type StatTone = 'pink' | 'blue' | 'yellow' | 'mauve' | 'green'

const toneFill: Record<StatTone, string> = {
  pink: 'fill-tone-pink',
  blue: 'fill-tone-blue',
  yellow: 'fill-tone-yellow',
  mauve: 'fill-tone-mauve',
  green: 'fill-tone-green',
}

const toneBg: Record<StatTone, string> = {
  pink: 'bg-tone-pink',
  blue: 'bg-tone-blue',
  yellow: 'bg-tone-yellow',
  mauve: 'bg-tone-mauve',
  green: 'bg-tone-green',
}

/**
 * The card silhouette from Figma ("Subtract"): a rounded rectangle whose bottom-left corner
 * holds a 60×60 pocket for the arrow button, joined by 30px concave/convex curves.
 * Generated per size so the curves never distort when the card stretches. Figma's px geometry is
 * multiplied by `unit` (root font size / 16) so the pocket scales with the rem-based arrow button.
 */
function notchedPath(w: number, h: number, unit = 1) {
  const [p30, p60, p90] = [30 * unit, 60 * unit, 90 * unit]
  const radius = Math.max(0, Math.min(40 * unit, h - p90, w / 4))
  return [
    `M${radius},0`,
    `H${w - radius}`,
    `A${radius},${radius} 0 0 1 ${w},${radius}`,
    `V${h - radius}`,
    `A${radius},${radius} 0 0 1 ${w - radius},${h}`,
    `H${p90}`,
    `A${p30},${p30} 0 0 1 ${p60},${h - p30}`,
    `A${p30},${p30} 0 0 0 ${p30},${h - p60}`,
    `A${p30},${p30} 0 0 1 0,${h - p90}`,
    `V${radius}`,
    `A${radius},${radius} 0 0 1 ${radius},0`,
    'Z',
  ].join(' ')
}

/** Current rem size relative to the 16px the Figma geometry was drawn at. */
const remUnit = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1

interface StatCardProps {
  title: string
  subtitle?: string
  value: ReactNode
  /** Shows a placeholder instead of the value while the numbers load. */
  loading?: boolean
  tone: StatTone
  /** Where the arrow button leads. Omit for the plain (non-notched) variant. */
  to?: string
  className?: string
}

/** KPI card. With `to` it renders the notched silhouette + arrow link; without, a plain tile. */
export function StatCard({ title, subtitle, value, loading, tone, to, className }: StatCardProps) {
  const [ref, { width, height }] = useElementSize<HTMLDivElement>()
  const notched = Boolean(to)

  return (
    <div
      ref={ref}
      className={cn(
        // min-w-0 + wrap-break-word let five cards share a narrow row without overflowing.
        'relative isolate flex min-h-[8.875rem] min-w-0 flex-col justify-between p-6 wrap-break-word lg:p-5 xl:p-6',
        notched ? '' : cn('rounded-card', toneBg[tone]),
        className,
      )}
    >
      {notched && width > 0 ? (
        <svg
          aria-hidden
          // The path puts the pocket bottom-left (RTL, as in Figma); mirror it so it follows the
          // arrow button to the bottom-right in LTR languages.
          className="absolute inset-0 -z-10 ltr:-scale-x-100"
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
        >
          <path d={notchedPath(width, height, remUnit())} className={toneFill[tone]} />
        </svg>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <p className="text-heading text-ink">{title}</p>
        {subtitle ? <p className="text-caption text-ink-muted">{subtitle}</p> : null}
      </div>

      {loading ? (
        <Skeleton className="my-1.5 h-[1.625rem] w-16 bg-white/60" />
      ) : (
        <p className="text-title text-ink">{value}</p>
      )}

      {to ? (
        <Link
          to={to}
          aria-label={title}
          className="absolute end-2.5 bottom-2.5 flex size-10 items-center justify-center rounded-full bg-black text-white transition-transform hover:scale-105 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
        >
          <Icon icon={ArrowUpRight01Icon} size={24} mirrored />
        </Link>
      ) : null}
    </div>
  )
}

/** Small read-only tile (member dashboard): title top, muted value bottom. */
export function InfoTile({
  title,
  value,
  tone,
  loading,
}: {
  title: string
  value: ReactNode
  tone: StatTone
  loading?: boolean
}) {
  const numeric = typeof value === 'number'
  return (
    <div className={cn('flex h-[7.25rem] flex-col justify-between rounded-card p-6 pb-3', toneBg[tone])}>
      <p className="text-heading text-ink">{title}</p>
      {loading ? (
        <Skeleton className="mb-2 h-5 w-24 bg-white/60" />
      ) : (
        <p className={cn('text-ink-muted', numeric ? 'text-title' : 'text-heading')}>{value}</p>
      )}
    </div>
  )
}

/** White strip that hosts a row of stat cards. */
export function StatGrid({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        // Use a single row of equal-width cards from lg, regardless of the card count.
        'grid grid-cols-1 gap-3 rounded-card bg-surface p-3 sm:grid-cols-2 sm:gap-4 sm:p-4 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:p-6 2xl:gap-6',
        className,
      )}
    >
      {children}
    </div>
  )
}
