import { useTranslations } from 'use-intl'

import { reviewStatusTone } from '@/shared/config/lookups'
import { useFormat } from '@/shared/i18n'
import { Avatar } from '@/shared/ui/avatar'
import { StatusBadge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogBody, DialogContent, DialogFooter } from '@/shared/ui/dialog'

import type { MatchResult } from '../model'

interface MatchProfileDialogProps {
  match: MatchResult | null
  onOpenChange: (open: boolean) => void
  onDecide: (decision: 'accepted' | 'rejected') => void
  busy: boolean
}

/** Quick look at a candidate before accepting/rejecting them. */
export function MatchProfileDialog({ match, onOpenChange, onDecide, busy }: MatchProfileDialogProps) {
  const t = useTranslations('clientDetails.matches')
  const tSource = useTranslations('lookups.requestSource')
  const format = useFormat()

  return (
    <Dialog open={match !== null} onOpenChange={onOpenChange}>
      {match ? (
        <DialogContent size="sm" title={t('profileDialog.title')}>
          <DialogBody>
            <div className="flex items-center gap-3 rounded-panel border border-line p-4">
              <Avatar name={match.matchName} size="lg" />
              <p className="text-heading text-ink">{match.matchName}</p>
            </div>
            <dl className="grid grid-cols-2 gap-y-3 text-body">
              <dt className="text-ink-muted">{t('columns.score')}</dt>
              <dd>{format.percent(match.score)}</dd>
              <dt className="text-ink-muted">{t('columns.source')}</dt>
              <dd>{tSource(match.source)}</dd>
              <dt className="text-ink-muted">{t('columns.date')}</dt>
              <dd>{format.dateTime(match.createdAt)}</dd>
              <dt className="text-ink-muted">{t('columns.status')}</dt>
              <dd>
                <StatusBadge tone={reviewStatusTone[match.status]}>{t(`status.${match.status}`)}</StatusBadge>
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
              {t('reject')}
            </Button>
            <Button
              variant="positive"
              size="md"
              disabled={busy || match.status === 'accepted'}
              onClick={() => onDecide('accepted')}
            >
              {t('accept')}
            </Button>
          </DialogFooter>
        </DialogContent>
      ) : null}
    </Dialog>
  )
}
