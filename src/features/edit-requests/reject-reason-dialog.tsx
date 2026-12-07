import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useTranslations } from 'use-intl'
import { z } from 'zod'

import { Button } from '@/shared/ui/button'
import { Dialog, DialogBody, DialogContent, DialogFooter } from '@/shared/ui/dialog'
import { Field, Textarea } from '@/shared/ui/form'

// Messages are keys of `locales/<lang>/validation.json`, translated by <Field>.
const schema = z.object({
  reason: z.string().trim().min(5, 'rejectReason').max(500, 'tooLong'),
})

interface RejectReasonDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (reason: string) => void
  submitting: boolean
}

export function RejectReasonDialog({ open, onOpenChange, onSubmit, submitting }: RejectReasonDialogProps) {
  const t = useTranslations('editRequests.rejectDialog')
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { reason: '' },
  })

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) form.reset()
        onOpenChange(next)
      }}
    >
      <DialogContent size="sm" title={t('title')}>
        <form onSubmit={form.handleSubmit(({ reason }) => onSubmit(reason))} noValidate className="contents">
          <DialogBody className="gap-6 pt-6">
            <p className="text-caption text-ink-strong">{t('description')}</p>
            <Field label={t('reasonLabel')} size="sm" error={form.formState.errors.reason?.message}>
              <Textarea placeholder={t('reasonPlaceholder')} {...form.register('reason')} />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button type="submit" size="md" className="w-[6.5rem]" loading={submitting}>
              {t('submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
