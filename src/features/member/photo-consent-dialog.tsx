import { useTranslations } from 'use-intl'

import consentArt from '@/assets/images/photo-consent.svg'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogBody, DialogContent, DialogFooter } from '@/shared/ui/dialog'

import { useSetPhotoVisibility } from './api'

interface PhotoConsentDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Asks a female member whether her photo may be shown to male candidates. */
export function PhotoConsentDialog({ open, onOpenChange }: PhotoConsentDialogProps) {
  const t = useTranslations('member.photoConsent')
  const setVisibility = useSetPhotoVisibility()

  const choose = (visibility: 'shown' | 'hidden') =>
    setVisibility.mutate(visibility, { onSuccess: () => onOpenChange(false) })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="lg" hideTitle title={t('question')} className="max-w-[42.9375rem] rounded-lg">
        <DialogBody className="items-center gap-6 px-6 pt-0 pb-8 text-center">
          <img
            src={consentArt}
            alt=""
            width={341}
            height={341}
            className="h-auto max-h-[40dvh] w-[21.3125rem] object-contain"
          />
          <p className="text-subtitle text-ink">{t('question')}</p>
          <p className="max-w-[31.3125rem] text-heading text-ink-muted">{t('body')}</p>
        </DialogBody>
        <DialogFooter className="px-6">
          <Button
            size="md"
            className="flex-1"
            loading={setVisibility.isPending && setVisibility.variables === 'shown'}
            disabled={setVisibility.isPending}
            onClick={() => choose('shown')}
          >
            {t('accept')}
          </Button>
          <Button
            size="md"
            variant="outline"
            className="flex-1"
            loading={setVisibility.isPending && setVisibility.variables === 'hidden'}
            disabled={setVisibility.isPending}
            onClick={() => choose('hidden')}
          >
            {t('decline')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
