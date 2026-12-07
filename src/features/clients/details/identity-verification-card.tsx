import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useTranslations } from 'use-intl'

import { useFormat } from '@/shared/i18n'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { ImageUploadSlot, MAX_IMAGE_BYTES } from '@/shared/ui/image-upload-slot'
import { Panel, SectionHeader } from '@/shared/ui/panel'
import { LoadingRegion, Skeleton } from '@/shared/ui/skeleton'

import { clientDocumentsQuery, useUploadIdentityDocuments } from '../api'
import type { IdentitySlot } from '../model'
import { useClientId } from './client-context'

type Pending = Partial<Record<IdentitySlot, { file: File; preview: string }>>

/** Number of identity slots (ID front/back + two photos) — sizes the loading placeholder. */
const SLOT_COUNT = 4

export function IdentityVerificationCard() {
  const t = useTranslations('clientDetails.identity')
  const tSlot = useTranslations('lookups.identitySlot')
  const format = useFormat()
  const clientId = useClientId()
  const { data: documents = [], isPending: loading } = useQuery(clientDocumentsQuery(clientId))
  const upload = useUploadIdentityDocuments(clientId)
  const [pending, setPending] = useState<Pending>({})
  /** Every preview URL created here, so they can all be released on unmount. */
  const previewUrls = useRef(new Set<string>())

  useEffect(() => {
    const urls = previewUrls.current
    return () => urls.forEach((url) => URL.revokeObjectURL(url))
  }, [])

  const select = (slot: IdentitySlot, file: File) => {
    const preview = URL.createObjectURL(file)
    previewUrls.current.add(preview)
    setPending((prev) => ({ ...prev, [slot]: { file, preview } }))
  }

  const submit = async () => {
    const files = Object.fromEntries(
      Object.entries(pending).map(([slot, entry]) => [slot, entry?.file]),
    ) as Partial<Record<IdentitySlot, File>>
    await upload.mutateAsync(files)
    setPending({})
  }

  const hasPending = Object.keys(pending).length > 0

  return (
    <Panel className="flex flex-col gap-6 px-4">
      <SectionHeader title={t('title')} description={t('description')} />

      <LoadingRegion
        loading={loading}
        skeleton={
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: SLOT_COUNT }, (_, index) => (
              <Skeleton key={index} className="h-[13.25rem] rounded-panel" />
            ))}
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {documents.map((doc) => (
            <ImageUploadSlot
              key={doc.slot}
              label={tSlot(doc.slot)}
              src={pending[doc.slot]?.preview ?? doc.url}
              onSelect={(file) => select(doc.slot, file)}
              disabled={upload.isPending}
            />
          ))}
        </div>
      </LoadingRegion>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Alert className="text-body">
          {t('formats', { max: format.number(MAX_IMAGE_BYTES / 1024 / 1024) })}
        </Alert>
        <Button variant="outline" onClick={submit} disabled={!hasPending} loading={upload.isPending}>
          {t('submit')}
        </Button>
      </div>
    </Panel>
  )
}
