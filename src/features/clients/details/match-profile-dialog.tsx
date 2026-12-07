import { labelOf, requestSourceOptions } from '@/shared/config/lookups'
import { formatDateTime, formatPercent } from '@/shared/lib/format'
import { Avatar } from '@/shared/ui/avatar'
import { StatusBadge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogBody, DialogContent, DialogFooter } from '@/shared/ui/dialog'

import type { MatchResult } from '../model'
import { matchStatusMeta } from './matches-columns'

interface MatchProfileDialogProps {
  match: MatchResult | null
  onOpenChange: (open: boolean) => void
  onDecide: (decision: 'accepted' | 'rejected') => void
  busy: boolean
}

/** Quick look at a candidate before accepting/rejecting them. */
export function MatchProfileDialog({ match, onOpenChange, onDecide, busy }: MatchProfileDialogProps) {
  return (
    <Dialog open={match !== null} onOpenChange={onOpenChange}>
      {match ? (
        <DialogContent size="sm" title="ملف المرشح">
          <DialogBody>
            <div className="flex items-center gap-3 rounded-panel border border-line p-4">
              <Avatar name={match.matchName} size="lg" />
              <p className="text-heading text-ink">{match.matchName}</p>
            </div>
            <dl className="grid grid-cols-2 gap-y-3 text-body">
              <dt className="text-ink-muted">نسبة التطابق</dt>
              <dd>{formatPercent(match.score)}</dd>
              <dt className="text-ink-muted">نوع الطلب</dt>
              <dd>{labelOf(requestSourceOptions, match.source)}</dd>
              <dt className="text-ink-muted">التاريخ</dt>
              <dd>{formatDateTime(match.createdAt)}</dd>
              <dt className="text-ink-muted">الحالة</dt>
              <dd>
                <StatusBadge tone={matchStatusMeta[match.status].tone}>
                  {matchStatusMeta[match.status].label}
                </StatusBadge>
              </dd>
            </dl>
          </DialogBody>
          <DialogFooter className="gap-3">
            <Button
              variant="negative"
              size="md"
              disabled={busy || match.status === 'rejected'}
              onClick={() => onDecide('rejected')}
            >
              رفض
            </Button>
            <Button
              variant="positive"
              size="md"
              disabled={busy || match.status === 'accepted'}
              onClick={() => onDecide('accepted')}
            >
              قبول
            </Button>
          </DialogFooter>
        </DialogContent>
      ) : null}
    </Dialog>
  )
}
