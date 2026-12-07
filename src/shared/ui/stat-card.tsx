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
 * Generated per size so the curves never distort when the card stretches.
 */
function notchedPath(w: number, h: number, r = 40) {
  const radius = Math.max(0, Math.min(r, h - 90, w / 4))
  return [
    `M${radius},0`,
    `H${w - radius}`,
    `A${radius},${radius} 0 0 1 ${w},${radius}`,
    `V${h - radius}`,
    `A${radius},${radius} 0 0 1 ${w - radius},${h}`,
    'H90',
    `A30,30 0 0 1 60,${h - 30}`,
    `A30,30 0 0 0 30,${h - 60}`,
    `A30,30 0 0 1 0,${h - 90}`,
    `V${radius}`,
    `A${radius},${radius} 0 0 1 ${radius},0`,
    'Z',
  ].join(' ')
}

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
        'relative isolate flex min-h-[142px] flex-col justify-between p-6',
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
          <path d={notchedPath(width, height)} className={toneFill[tone]} />
        </svg>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <p className="text-heading text-ink">{title}</p>
        {subtitle ? <p className="text-caption text-ink-muted">{subtitle}</p> : null}
      </div>

      {loading ? (
        <Skeleton className="my-1.5 h-[26px] w-16 bg-white/60" />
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
    <div className={cn('flex h-[116px] flex-col justify-between rounded-card p-6 pb-3', toneBg[tone])}>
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
        'grid auto-cols-fr grid-flow-col gap-6 rounded-card bg-surface p-6 max-lg:grid-flow-row max-lg:grid-cols-2',
        className,
      )}
    >
      {children}
    </div>
  )
}
