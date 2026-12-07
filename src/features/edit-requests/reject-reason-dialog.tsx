import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '@/shared/ui/button'
import { Dialog, DialogBody, DialogContent, DialogFooter } from '@/shared/ui/dialog'
import { Field, Textarea } from '@/shared/ui/form'

const schema = z.object({
  reason: z.string().trim().min(5, 'يرجى كتابة سبب الرفض (5 أحرف على الأقل)').max(500),
})

interface RejectReasonDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (reason: string) => void
  submitting: boolean
}

export function RejectReasonDialog({ open, onOpenChange, onSubmit, submitting }: RejectReasonDialogProps) {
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
      <DialogContent size="sm" title="رفض طلب التعديل">
        <form onSubmit={form.handleSubmit(({ reason }) => onSubmit(reason))} noValidate className="contents">
          <DialogBody className="gap-6 pt-6">
            <p className="text-caption text-ink-strong">
              يرجى توضيح سبب رفض التعديل، وسيتم إشعار المستخدم بالسبب.
            </p>
            <Field label="سبب الرفض" size="sm" error={form.formState.errors.reason?.message}>
              <Textarea placeholder="اكتب سبب الرفض هنا..." {...form.register('reason')} />
            </Field>
          </DialogBody>
          <DialogFooter>
            <Button type="submit" size="md" className="w-[104px]" loading={submitting}>
              ارسال
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
