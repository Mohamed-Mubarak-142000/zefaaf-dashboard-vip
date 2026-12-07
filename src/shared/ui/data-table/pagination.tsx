import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ZoomInAreaIcon,
  ZoomOutAreaIcon,
} from '@hugeicons/core-free-icons'

import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'

import { Icon } from '../icon'

type PageItem = number | 'gap'

/** 1 … around current … last — mirrors Figma's "1 2 3 4 … 8" layout. */
export function getPageItems(current: number, total: number, siblings = 1): PageItem[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const start = Math.max(2, current - siblings)
  const end = Math.min(total - 1, current + siblings)
  const items: PageItem[] = [1]
  if (start > 2) items.push('gap')
  for (let page = start; page <= end; page++) items.push(page)
  if (end < total - 1) items.push('gap')
  items.push(total)
  return items
}

interface PaginationProps {
  page: number
  pageCount: number
  onPageChange: (page: number) => void
  /** Optional zoom control shown at the far side (Figma "Zooming"). */
  zoom?: { value: number; onChange: (value: number) => void }
}

const cellClass =
  'flex size-8 items-center justify-center rounded-lg text-body text-ink-strong outline-none focus-visible:ring-2 focus-visible:ring-brand/40'

export function Pagination({ page, pageCount, onPageChange, zoom }: PaginationProps) {
  const t = useTranslations('common.pagination')
  if (pageCount <= 0) return null
  const items = getPageItems(page, pageCount)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 bg-surface px-4 py-3">
      <nav aria-label={t('label')} className="flex items-center gap-0.5">
        {/* Figma shows only the "next" chevron; "previous" appears once there is somewhere to go back to. */}
        {page > 1 ? (
          <button
            type="button"
            aria-label={t('previous')}
            onClick={() => onPageChange(page - 1)}
            className={cn(cellClass, 'cursor-pointer')}
          >
            <Icon icon={ArrowLeft01Icon} size={16} mirrored />
          </button>
        ) : null}
        {items.map((item, index) =>
          item === 'gap' ? (
            <span key={`gap-${index}`} className={cellClass} aria-hidden>
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === page ? 'page' : undefined}
              onClick={() => onPageChange(item)}
              className={cn(
                cellClass,
                'cursor-pointer',
                item === page && 'border border-brand-accent bg-brand-tint text-brand-accent',
              )}
            >
              {item}
            </button>
          ),
        )}
        <button
          type="button"
          aria-label={t('next')}
          disabled={page >= pageCount}
          onClick={() => onPageChange(page + 1)}
          className={cn(cellClass, 'cursor-pointer disabled:cursor-default disabled:opacity-40')}
        >
          <Icon icon={ArrowRight01Icon} size={16} mirrored />
        </button>
      </nav>

      {zoom ? (
        <div className="flex items-center gap-2 text-body text-ink-strong">
          <button
            type="button"
            aria-label={t('zoomIn')}
            onClick={() => zoom.onChange(Math.min(zoom.value + 10, 150))}
            className="cursor-pointer"
          >
            <Icon icon={ZoomInAreaIcon} size={16} />
          </button>
          <span className="tabular-nums">{zoom.value}%</span>
          <button
            type="button"
            aria-label={t('zoomOut')}
            onClick={() => zoom.onChange(Math.max(zoom.value - 10, 70))}
            className="cursor-pointer"
          >
            <Icon icon={ZoomOutAreaIcon} size={16} />
          </button>
        </div>
      ) : null}
    </div>
  )
}
