import { Call02Icon, Copy01Icon, Mail01Icon, ViewIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'
import { Avatar } from '@/shared/ui/avatar'
import { Tag } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Icon } from '@/shared/ui/icon'
import { Panel } from '@/shared/ui/panel'
import { LoadingRegion, Skeleton } from '@/shared/ui/skeleton'

import type { ClientProfile } from '../model'
import { CredentialsDialog } from './credentials-dialog'

export function ClientHeaderCard({ client }: { client: ClientProfile }) {
  const t = useTranslations('clientDetails.header')
  const tLookups = useTranslations('lookups')
  const [credentialsOpen, setCredentialsOpen] = useState(false)

  const copyEmail = async () => {
    await navigator.clipboard.writeText(client.email)
    toast.success(t('emailCopied'))
  }

  return (
    <Panel className="flex flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Avatar name={client.name} size="xs" tone="gradient" />
          <p className="text-body text-ink">{client.name}</p>
        </div>
        <Button variant="outline" size="sm" className="text-caption" onClick={() => setCredentialsOpen(true)}>
          {t('showPassword')}
          <Icon icon={ViewIcon} size={24} />
        </Button>
      </div>

      <ul className="flex flex-wrap items-center gap-3">
        <li className="flex items-center gap-3 rounded-full bg-brand-soft px-3 py-2 text-body text-ink">
          <Icon icon={Mail01Icon} size={24} />
          <bdi>{client.email}</bdi>
          <button
            type="button"
            onClick={copyEmail}
            aria-label={t('copyEmail')}
            className="ms-6 cursor-pointer text-ink hover:text-brand"
          >
            <Icon icon={Copy01Icon} size={24} />
          </button>
        </li>
        <li>
          <Tag tone="soft" size="lg" icon={Call02Icon} className="gap-3">
            <bdi dir="ltr">{client.phone}</bdi>
          </Tag>
        </li>
        <li>
          <Tag tone="neutral" size="lg">
            {tLookups(`gender.${client.gender}`)}
          </Tag>
        </li>
        <li>
          <Tag tone="neutral" size="lg">
            {client.documentsSubmitted ? t('documents.submitted') : t('documents.notSubmitted')}
          </Tag>
        </li>
        <li>
          <Tag tone="neutral" size="lg">
            {tLookups(`serviceStatus.${client.serviceStatus}`)}
          </Tag>
        </li>
        <li>
          <Tag tone="neutral" size="lg">
            {tLookups(`photoVisibility.${client.photoVisibility}`)}
          </Tag>
        </li>
      </ul>

      <CredentialsDialog clientId={client.id} open={credentialsOpen} onOpenChange={setCredentialsOpen} />
    </Panel>
  )
}

/** Same footprint as the header card while the client loads. */
export function ClientHeaderCardSkeleton() {
  const chipWidths = ['w-64', 'w-40', 'w-16', 'w-24', 'w-28', 'w-32']
  return (
    <LoadingRegion
      loading
      skeleton={
        <Panel className="flex flex-col gap-4 p-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Skeleton className="size-[1.8125rem] rounded-full" />
              <Skeleton className="h-4 w-36" />
            </div>
            <Skeleton className="h-8 w-32 rounded-full" />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {chipWidths.map((width) => (
              <Skeleton key={width} className={cn('h-10 rounded-full', width)} />
            ))}
          </div>
        </Panel>
      }
    >
      {null}
    </LoadingRegion>
  )
}
