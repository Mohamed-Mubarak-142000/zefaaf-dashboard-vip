import { useQuery } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'

import { reviewStatusMeta } from '@/shared/config/lookups'
import { cn } from '@/shared/lib/cn'
import { Avatar } from '@/shared/ui/avatar'
import { StatusBadge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogBody, DialogContent, DialogFooter } from '@/shared/ui/dialog'
import { Spinner } from '@/shared/ui/spinner'

import { editRequestDetailQuery, useReviewEditRequest, type ChangeDecision, type EditRequest } from './api'
import { DecisionControl } from './decision-control'
import { RejectReasonDialog } from './reject-reason-dialog'

const pendingMeta = { label: 'قيد المراجعة', tone: 'warning' } as const

const formatStamp = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat('ar-EG-u-nu-latn', { dateStyle: 'short', timeStyle: 'short' }).format(
        new Date(iso),
      )
    : '-'

interface EditRequestDialogProps {
  requestId: string | null
  onOpenChange: (open: boolean) => void
}

export function EditRequestDialog({ requestId, onOpenChange }: EditRequestDialogProps) {
  return (
    <Dialog open={requestId !== null} onOpenChange={onOpenChange}>
      {requestId ? (
        <DialogContent size="lg" title="تفاصيل طلب التعديل" className="max-h-[min(748px,calc(100dvh-2rem))]">
          <EditRequestDetails requestId={requestId} onDone={() => onOpenChange(false)} />
        </DialogContent>
      ) : null}
    </Dialog>
  )
}

function EditRequestDetails({ requestId, onDone }: { requestId: string; onDone: () => void }) {
  const { data: request, isPending } = useQuery(editRequestDetailQuery(requestId))
  const review = useReviewEditRequest(requestId)
  const [drafts, setDrafts] = useState<Record<string, ChangeDecision>>({})
  const [askReason, setAskReason] = useState(false)

  if (isPending || !request) {
    return (
      <DialogBody className="items-center py-16">
        <Spinner className="text-brand" />
      </DialogBody>
    )
  }

  const setDraft = (id: string, decision: ChangeDecision | undefined) =>
    setDrafts(({ [id]: _removed, ...rest }) => (decision ? { ...rest, [id]: decision } : rest))

  const hasDrafts = Object.keys(drafts).length > 0
  const hasRejection = Object.values(drafts).includes('rejected')

  const save = (rejectionReason?: string) =>
    review.mutate(
      { decisions: drafts, rejectionReason },
      {
        onSuccess: () => {
          setDrafts({})
          setAskReason(false)
          onDone()
        },
      },
    )

  const statusMeta = request.status === 'pending' ? pendingMeta : reviewStatusMeta[request.status]

  return (
    <>
      <DialogBody className="gap-3">
        <div className="flex items-center gap-3 rounded-panel border border-ink-placeholder/30 p-4">
          <Avatar name={request.user.name} src={request.user.photoUrl} size="lg" />
          <p className="text-heading font-semibold text-ink-strong" dir="ltr">
            {request.user.name}
          </p>
        </div>

        <InfoCard>
          <div className="overflow-hidden rounded-t-[15px] rounded-b-[15px] border border-line-table">
            <p className="flex h-[50px] items-center bg-surface-subtle px-4 text-body text-ink-strong">
              {request.kind === 'profile' ? 'طلب تعديل الملف الشخصي' : 'طلب تعديل صور الهوية'}
            </p>
            <dl className="grid grid-cols-2 text-body">
              <InfoCell label="حالة الطلب">
                <StatusBadge tone={statusMeta.tone}>{statusMeta.label}</StatusBadge>
              </InfoCell>
              <InfoCell label="تاريخ الطلب">{formatStamp(request.createdAt)}</InfoCell>
              <InfoCell label="تم اتخاذ القرار بواسطة" last>
                {request.decidedBy ?? '-'}
              </InfoCell>
              <InfoCell label="تاريخ القرار" last>
                {formatStamp(request.decidedAt)}
              </InfoCell>
            </dl>
          </div>
        </InfoCard>

        {request.changes.length > 0 ? (
          <InfoCard title="التعديل">
            <FieldChangesTable request={request} drafts={drafts} onDecide={setDraft} />
          </InfoCard>
        ) : null}

        {request.imageChanges.map((change) => (
          <InfoCard
            key={change.id}
            title="التعديل"
            aside={
              <DecisionControl
                size="md"
                label="صورة الهوية"
                saved={change.decision}
                draft={drafts[change.id]}
                onChange={(decision) => setDraft(change.id, decision)}
              />
            }
          >
            <div className="grid grid-cols-2 gap-3">
              <ImageBox label="صورة الهوية سابقا" src={change.previousUrl} />
              <ImageBox label="صورة الهوية الجديدة" src={change.nextUrl} />
            </div>
          </InfoCard>
        ))}
      </DialogBody>

      {request.status === 'pending' ? (
        <DialogFooter>
          <Button
            size="md"
            className="w-[104px]"
            disabled={!hasDrafts}
            loading={review.isPending && !askReason}
            onClick={() => (hasRejection ? setAskReason(true) : save())}
          >
            حفظ
          </Button>
        </DialogFooter>
      ) : null}

      <RejectReasonDialog
        open={askReason}
        onOpenChange={setAskReason}
        onSubmit={save}
        submitting={review.isPending}
      />
    </>
  )
}

function InfoCard({ title, aside, children }: { title?: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3 rounded-lg border border-ink-placeholder/30 bg-surface p-4">
      {title ? (
        <header className="flex items-center justify-between gap-3">
          <h3 className="text-heading font-bold text-ink-strong">{title}</h3>
          {aside}
        </header>
      ) : null}
      {children}
    </section>
  )
}

function InfoCell({ label, children, last }: { label: string; children: ReactNode; last?: boolean }) {
  return (
    <div
      className={cn(
        'flex h-[50px] items-center justify-between gap-2 border-s border-line-table px-4 first:border-s-0 odd:border-s-0',
        !last && 'border-b',
      )}
    >
      <dt className="text-ink-strong">{label}</dt>
      <dd className="text-caption text-ink-strong">{children}</dd>
    </div>
  )
}

function FieldChangesTable({
  request,
  drafts,
  onDecide,
}: {
  request: EditRequest
  drafts: Record<string, ChangeDecision>
  onDecide: (id: string, decision: ChangeDecision | undefined) => void
}) {
  return (
    <div className="overflow-hidden rounded-panel border border-line-table">
      <table className="w-full table-fixed border-collapse text-body">
        <thead className="bg-surface-subtle text-ink-strong">
          <tr>
            {['الحقل', 'البيانات السابقة', 'البيانات الجديدة', 'الاجراءات'].map((title) => (
              <th
                key={title}
                scope="col"
                className="h-[50px] border-s border-line-table px-4 text-start font-normal first:border-s-0"
              >
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {request.changes.map((change) => (
            <tr key={change.id} className="border-t border-line-table">
              <td className="h-[50px] px-4">{change.label}</td>
              <td className="border-s border-line-table px-4 text-center">{change.previous}</td>
              <td className="border-s border-line-table px-4 text-center">{change.next}</td>
              <td className="border-s border-line-table px-3 py-1 text-center">
                <DecisionControl
                  label={change.label}
                  saved={change.decision}
                  draft={drafts[change.id]}
                  onChange={(decision) => onDecide(change.id, decision)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function ImageBox({ label, src }: { label: string; src: string }) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-ink-strong">{label}</figcaption>
      <div className="flex h-[171px] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-ink-placeholder px-4 py-2">
        <img src={src} alt={label} className="max-h-full max-w-full object-contain" />
      </div>
    </figure>
  )
}
