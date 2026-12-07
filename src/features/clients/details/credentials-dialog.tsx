import { useQuery } from '@tanstack/react-query'

import { Dialog, DialogBody, DialogContent } from '@/shared/ui/dialog'
import { Spinner } from '@/shared/ui/spinner'

import { clientCredentialsQuery } from '../api'

interface CredentialsDialogProps {
  clientId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Shows the client's login credentials. Fetched only while open and never cached. */
export function CredentialsDialog({ clientId, open, onOpenChange }: CredentialsDialogProps) {
  const { data, isPending } = useQuery({ ...clientCredentialsQuery(clientId), enabled: open })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm" title="بيانات الدخول">
        <DialogBody className="gap-3 pb-6">
          {isPending ? (
            <Spinner className="mx-auto text-brand" />
          ) : (
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-body">
              <dt className="text-ink-muted">البريد الإلكتروني</dt>
              <dd dir="ltr" className="text-end text-ink">
                {data?.email}
              </dd>
              <dt className="text-ink-muted">كلمة المرور</dt>
              <dd dir="ltr" className="text-end font-medium text-ink select-all">
                {data?.password}
              </dd>
            </dl>
          )}
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
