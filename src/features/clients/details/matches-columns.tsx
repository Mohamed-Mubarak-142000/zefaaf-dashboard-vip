import { labelOf, requestSourceOptions } from '@/shared/config/lookups'
import { formatDateTime, formatPercent } from '@/shared/lib/format'
import { StatusBadge, type StatusTone } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { columnHelperFor } from '@/shared/ui/data-table'
import { Checkbox } from '@/shared/ui/form'

import type { MatchResult } from '../model'

/** In the matches context "pending" reads "قيد المراجعة". */
export const matchStatusMeta: Record<MatchResult['status'], { label: string; tone: StatusTone }> = {
  accepted: { label: 'مقبول', tone: 'success' },
  pending: { label: 'قيد المراجعة', tone: 'warning' },
  rejected: { label: 'مرفوض', tone: 'danger' },
}

interface MatchColumnOptions {
  isSelected: (id: string) => boolean
  onToggle: (id: string, selected: boolean) => void
  onView: (match: MatchResult) => void
  onDecide: (id: string, decision: 'accepted' | 'rejected') => void
  busy: boolean
}

const col = columnHelperFor<MatchResult>()

export const buildMatchColumns = ({ isSelected, onToggle, onView, onDecide, busy }: MatchColumnOptions) =>
  col.columns([
    col.accessor('matchName', { header: 'الاسم' }),
    col.accessor('score', { header: 'نسبة التطابق', cell: (info) => formatPercent(info.getValue()) }),
    col.accessor('source', {
      header: 'نوع الطلب',
      cell: (info) => labelOf(requestSourceOptions, info.getValue()),
    }),
    col.accessor('createdAt', {
      header: 'التاريخ',
      meta: { cellClassName: 'text-caption whitespace-nowrap' },
      cell: (info) => formatDateTime(info.getValue()),
    }),
    col.accessor('status', {
      header: 'الحالة',
      cell: (info) => {
        const meta = matchStatusMeta[info.getValue()]
        return <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
      },
    }),
    col.display({
      id: 'actions',
      header: 'الإجراءات',
      meta: { headerClassName: 'w-[314px]' },
      cell: ({ row }) => {
        const match = row.original
        return (
          <div className="flex items-center gap-3">
            <Checkbox
              aria-label={`تحديد ${match.matchName}`}
              checked={isSelected(match.id)}
              onCheckedChange={(on) => onToggle(match.id, on === true)}
            />
            <Button variant="secondary" size="sm" className="w-[88px]" onClick={() => onView(match)}>
              عرض الملف
            </Button>
            <Button
              variant="negative"
              size="sm"
              className="flex-1"
              disabled={busy || match.status === 'rejected'}
              onClick={() => onDecide(match.id, 'rejected')}
            >
              رفض
            </Button>
            <Button
              variant="positive"
              size="sm"
              className="flex-1"
              disabled={busy || match.status === 'accepted'}
              onClick={() => onDecide(match.id, 'accepted')}
            >
              قبول
            </Button>
          </div>
        )
      },
    }),
  ])
