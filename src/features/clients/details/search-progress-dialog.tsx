import { useTranslations } from 'use-intl'

import hourglassUrl from '@/assets/images/search-hourglass.png'
import { useFormat } from '@/shared/i18n'
import { cn } from '@/shared/lib/cn'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogBody, DialogContent } from '@/shared/ui/dialog'
import { Progress } from '@/shared/ui/progress'

import type { CandidateSearchState } from '../model'

interface SearchProgressDialogProps {
  open: boolean
  search: CandidateSearchState | undefined
  stopping: boolean
  onStop: () => void
  onClose: () => void
}

export function SearchProgressDialog({ open, search, stopping, onStop, onClose }: SearchProgressDialogProps) {
  const t = useTranslations('clientDetails.search.progress')
  const format = useFormat()
  const done = search?.status === 'done'

  const statusText = () => {
    if (!search || search.progress === 0) return t('starting')
    const counts = {
      scanned: search.scanned,
      scannedLabel: format.number(search.scanned),
      found: search.found,
      foundLabel: format.number(search.found),
    }
    return done ? t('doneSummary', counts) : t('runningSummary', counts)
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent size="md" title={t('title')} hideTitle>
        <DialogBody className="items-center gap-4 px-6 pt-0 pb-10 text-center sm:px-20">
          <img
            src={hourglassUrl}
            alt=""
            width={90}
            height={86}
            className={cn('h-auto w-[5.625rem]', !done && 'animate-pulse')}
          />
          <p className="text-subtitle text-ink" aria-live="polite">
            {done ? t('doneTitle') : t('title')}
          </p>
          <Progress value={search?.progress ?? 0} />
          <p className="text-body text-ink">{statusText()}</p>
          <Button className="mt-4" onClick={onStop} loading={stopping}>
            {done ? t('showResults') : t('stopAndShow')}
          </Button>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
