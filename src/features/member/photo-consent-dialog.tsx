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
  const setVisibility = useSetPhotoVisibility()

  const choose = (visibility: 'shown' | 'hidden') =>
    setVisibility.mutate(visibility, { onSuccess: () => onOpenChange(false) })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        size="lg"
        hideTitle
        title="هل توافقين على إظهار صورتك الشخصية للمرشحين من الرجال؟"
        className="max-w-[687px] rounded-lg"
      >
        <DialogBody className="items-center gap-6 px-6 pt-0 pb-8 text-center">
          <img src={consentArt} alt="" width={341} height={341} className="max-h-[40dvh] w-auto" />
          <p className="text-subtitle text-ink">هل توافقين على إظهار صورتك الشخصية للمرشحين من الرجال؟</p>
          <p className="max-w-[501px] text-heading text-ink-muted">
            الملفات الشخصية التي تحتوي على صورة تحظى بثقة واهتمام أكبر من المرشحين، مما يزيد من فرص القبول
            والحصول على ردود. اختاري ما يناسبك
          </p>
        </DialogBody>
        <DialogFooter className="px-6">
          <Button
            size="md"
            className="flex-1"
            loading={setVisibility.isPending && setVisibility.variables === 'shown'}
            disabled={setVisibility.isPending}
            onClick={() => choose('shown')}
          >
            نعم، أوافق على إظهار صورتي
          </Button>
          <Button
            size="md"
            variant="outline"
            className="flex-1"
            loading={setVisibility.isPending && setVisibility.variables === 'hidden'}
            disabled={setVisibility.isPending}
            onClick={() => choose('hidden')}
          >
            لا، أفضّل إخفاء صورتي
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
