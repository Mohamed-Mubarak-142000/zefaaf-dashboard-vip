import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'use-intl'

import { Dialog, DialogBody, DialogContent } from '@/shared/ui/dialog'
import { LoadingRegion, Skeleton } from '@/shared/ui/skeleton'

import { clientCredentialsQuery } from '../api'

interface CredentialsDialogProps {
  clientId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

/** Shows the client's login credentials. Fetched only while open and never cached. */
export function CredentialsDialog({ clientId, open, onOpenChange }: CredentialsDialogProps) {
  const t = useTranslations('clientDetails.credentials')
  const { data, isPending } = useQuery({ ...clientCredentialsQuery(clientId), enabled: open })

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent size="sm" title={t('title')}>
        <DialogBody className="gap-3 pb-6">
          <LoadingRegion
            loading={isPending}
            skeleton={
              <div className="grid grid-cols-[auto_1fr] items-center gap-x-6 gap-y-3">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="ms-auto h-4 w-44" />
                <Skeleton className="h-4 w-20" />
                <Skeleton className="ms-auto h-4 w-28" />
              </div>
            }
          >
            <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-body">
              <dt className="text-ink-muted">{t('email')}</dt>
              <dd dir="ltr" className="text-end text-ink">
                {data?.email}
              </dd>
              <dt className="text-ink-muted">{t('password')}</dt>
              <dd dir="ltr" className="text-end font-medium text-ink select-all">
                {data?.password}
              </dd>
            </dl>
          </LoadingRegion>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
