import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'

import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { ImageUploadSlot } from '@/shared/ui/image-upload-slot'
import { Panel, SectionHeader } from '@/shared/ui/panel'

import { clientDocumentsQuery, useUploadIdentityDocuments } from '../api'
import { identitySlotLabel, type IdentitySlot } from '../model'
import { useClient } from './client-context'

type Pending = Partial<Record<IdentitySlot, { file: File; preview: string }>>

export function IdentityVerificationCard() {
  const client = useClient()
  const { data: documents = [] } = useQuery(clientDocumentsQuery(client.id))
  const upload = useUploadIdentityDocuments(client.id)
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
      <SectionHeader
        title="التحقق من الهوية"
        description="إذا أرسل العميل صوره عبر واتساب، يمكنك رفعها هنا نيابة عنه — سيتم اعتبار الهوية موثّقة مباشرة بعد الرفع."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {documents.map((doc) => (
          <ImageUploadSlot
            key={doc.slot}
            label={identitySlotLabel[doc.slot]}
            src={pending[doc.slot]?.preview ?? doc.url}
            onSelect={(file) => select(doc.slot, file)}
            disabled={upload.isPending}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <Alert className="text-body">الصيغ المدعومة: JPG وPNG وWEBP، بحد أقصى 5 ميجابايت للصورة.</Alert>
        <Button variant="outline" onClick={submit} disabled={!hasPending} loading={upload.isPending}>
          رفع و توثيق الهوية
        </Button>
      </div>
    </Panel>
  )
}
