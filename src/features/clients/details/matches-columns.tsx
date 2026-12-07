import type { useTranslations } from 'use-intl'

import { reviewStatusTone } from '@/shared/config/lookups'
import type { Formatters } from '@/shared/i18n'
import { StatusBadge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { columnHelperFor } from '@/shared/ui/data-table'
import { Checkbox } from '@/shared/ui/form'

import type { MatchResult } from '../model'

/*
 * Match status labels come from `clientDetails.matches.status.*`, where "pending" reads
 * "in review" rather than the generic `lookups.reviewStatus.pending`.
 */

interface MatchColumnOptions {
  t: ReturnType<typeof useTranslations<'clientDetails.matches'>>
  tSource: ReturnType<typeof useTranslations<'lookups.requestSource'>>
  format: Formatters
  isSelected: (id: string) => boolean
  onToggle: (id: string, selected: boolean) => void
  onView: (match: MatchResult) => void
  onDecide: (id: string, decision: 'accepted' | 'rejected') => void
  busy: boolean
}

const col = columnHelperFor<MatchResult>()

export const buildMatchColumns = ({
  t,
  tSource,
  format,
  isSelected,
  onToggle,
  onView,
  onDecide,
  busy,
}: MatchColumnOptions) =>
  col.columns([
    col.accessor('matchName', { header: t('columns.name') }),
    col.accessor('score', { header: t('columns.score'), cell: (info) => format.percent(info.getValue()) }),
    col.accessor('source', {
      header: t('columns.source'),
      cell: (info) => tSource(info.getValue()),
    }),
    col.accessor('createdAt', {
      header: t('columns.date'),
      meta: { cellClassName: 'text-caption whitespace-nowrap' },
      cell: (info) => format.dateTime(info.getValue()),
    }),
    col.accessor('status', {
      header: t('columns.status'),
      cell: (info) => (
        <StatusBadge tone={reviewStatusTone[info.getValue()]}>{t(`status.${info.getValue()}`)}</StatusBadge>
      ),
    }),
    col.display({
      id: 'actions',
      header: t('columns.actions'),
      meta: { headerClassName: 'w-[19.625rem]' },
      cell: ({ row }) => {
        const match = row.original
        return (
          <div className="flex items-center gap-3">
            <Checkbox
              aria-label={t('selectRow', { name: match.matchName })}
              checked={isSelected(match.id)}
              onCheckedChange={(on) => onToggle(match.id, on === true)}
            />
            <Button variant="secondary" size="sm" className="w-[5.5rem]" onClick={() => onView(match)}>
              {t('viewProfile')}
            </Button>
            <Button
              variant="negative"
              size="sm"
              className="flex-1"
              disabled={busy || match.status === 'rejected'}
              onClick={() => onDecide(match.id, 'rejected')}
            >
              {t('reject')}
            </Button>
            <Button
              variant="positive"
              size="sm"
              className="flex-1"
              disabled={busy || match.status === 'accepted'}
              onClick={() => onDecide(match.id, 'accepted')}
            >
              {t('accept')}
            </Button>
          </div>
        )
      },
    }),
  ])
