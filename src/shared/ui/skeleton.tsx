import type { ComponentProps, ReactNode } from 'react'
import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'

/**
 * Loading placeholder block. Size it like the content it stands in for (`h-4 w-24`,
 * `size-14 rounded-full`…) so the layout does not jump when data arrives.
 */
export function Skeleton({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      aria-hidden
      className={cn(
        'animate-shimmer rounded-md bg-skeleton bg-[linear-gradient(90deg,transparent_25%,var(--color-skeleton-shine)_50%,transparent_75%)] bg-size-[200%_100%] motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  )
}

/** Wraps a skeleton layout so screen readers announce "loading" once instead of reading placeholders. */
export function LoadingRegion({
  loading,
  skeleton,
  children,
  className,
}: {
  loading: boolean
  skeleton: ReactNode
  children: ReactNode
  className?: string
}) {
  const t = useTranslations('common.status')
  if (!loading) return children
  return (
    <output aria-busy aria-label={t('loading')} className={cn('block', className)}>
      {skeleton}
    </output>
  )
}

/** Stacked text-line placeholders; the last line is shorter, like real paragraphs. */
export function SkeletonText({ lines = 2, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2', className)}>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton
          key={index}
          className={cn('h-3.5', index === lines - 1 && lines > 1 ? 'w-2/3' : 'w-full')}
        />
      ))}
    </div>
  )
}
