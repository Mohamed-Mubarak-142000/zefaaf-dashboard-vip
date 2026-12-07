import { useQuery } from '@tanstack/react-query'
import { useMemo, useState, type ReactNode } from 'react'
import { useLocale, useTranslations } from 'use-intl'

import { reviewStatusTone } from '@/shared/config/lookups'
import { cn } from '@/shared/lib/cn'
import { Avatar } from '@/shared/ui/avatar'
import { StatusBadge } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogBody, DialogContent, DialogFooter } from '@/shared/ui/dialog'
import { LoadingRegion, Skeleton } from '@/shared/ui/skeleton'

import {
  editRequestDetailQuery,
  useReviewEditRequest,
  type ChangeDecision,
  type EditRequest,
  type FieldChange,
} from './api'
import { DecisionControl } from './decision-control'
import { RejectReasonDialog } from './reject-reason-dialog'

/** Short date + time in the active language with Latin digits (e.g. "11/17/26, 10:51 AM" in English). */
function useStampFormat() {
  const locale = useLocale()
  return useMemo(() => {
    const format = new Intl.DateTimeFormat(`${locale}-u-nu-latn`, { dateStyle: 'short', timeStyle: 'short' })
    return (iso: string | null) => (iso ? format.format(new Date(iso)) : '-')
  }, [locale])
}

interface EditRequestDialogProps {
  requestId: string | null
  onOpenChange: (open: boolean) => void
}

export function EditRequestDialog({ requestId, onOpenChange }: EditRequestDialogProps) {
  const t = useTranslations('editRequests.dialog')
  return (
    <Dialog open={requestId !== null} onOpenChange={onOpenChange}>
      {requestId ? (
        <DialogContent size="lg" title={t('title')} className="max-h-[min(46.75rem,calc(100dvh-2rem))]">
          <EditRequestDetails requestId={requestId} onDone={() => onOpenChange(false)} />
        </DialogContent>
      ) : null}
    </Dialog>
  )
}

function EditRequestDetails({ requestId, onDone }: { requestId: string; onDone: () => void }) {
  const t = useTranslations('editRequests')
  const tLookups = useTranslations('lookups.reviewStatus')
  const formatStamp = useStampFormat()
  const { data: request, isPending } = useQuery(editRequestDetailQuery(requestId))
  const review = useReviewEditRequest(requestId)
  const [drafts, setDrafts] = useState<Record<string, ChangeDecision>>({})
  const [askReason, setAskReason] = useState(false)

  if (isPending || !request) {
    return (
      <DialogBody className="gap-3">
        <LoadingRegion loading skeleton={<DetailsSkeleton />}>
          {null}
        </LoadingRegion>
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

  // "Pending" reads "under review" here, unlike the shared review-status label.
  const statusLabel = request.status === 'pending' ? t('status.pending') : tLookups(request.status)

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
          <div className="overflow-hidden rounded-t-[0.9375rem] rounded-b-[0.9375rem] border border-line-table">
            <p className="flex h-[3.125rem] items-center bg-surface-subtle px-4 text-body text-ink-strong">
              {t(`dialog.kindTitle.${request.kind}`)}
            </p>
            <dl className="grid grid-cols-2 text-body">
              <InfoCell label={t('dialog.info.status')}>
                <StatusBadge tone={reviewStatusTone[request.status]}>{statusLabel}</StatusBadge>
              </InfoCell>
              <InfoCell label={t('dialog.info.createdAt')}>{formatStamp(request.createdAt)}</InfoCell>
              <InfoCell label={t('dialog.info.decidedBy')} last>
                {request.decidedBy ?? '-'}
              </InfoCell>
              <InfoCell label={t('dialog.info.decidedAt')} last>
                {formatStamp(request.decidedAt)}
              </InfoCell>
            </dl>
          </div>
        </InfoCard>

        {request.changes.length > 0 ? (
          <InfoCard title={t('dialog.changesTitle')}>
            <FieldChangesTable request={request} drafts={drafts} onDecide={setDraft} />
          </InfoCard>
        ) : null}

        {request.imageChanges.map((change) => (
          <InfoCard
            key={change.id}
            title={t('dialog.changesTitle')}
            aside={
              <DecisionControl
                size="md"
                label={t('dialog.identityPhoto')}
                saved={change.decision}
                draft={drafts[change.id]}
                onChange={(decision) => setDraft(change.id, decision)}
              />
            }
          >
            <div className="grid grid-cols-2 gap-3">
              <ImageBox label={t('dialog.previousIdentityPhoto')} src={change.previousUrl} />
              <ImageBox label={t('dialog.newIdentityPhoto')} src={change.nextUrl} />
            </div>
          </InfoCard>
        ))}
      </DialogBody>

      {request.status === 'pending' ? (
        <DialogFooter>
          <Button
            size="md"
            className="w-[6.5rem]"
            disabled={!hasDrafts}
            loading={review.isPending && !askReason}
            onClick={() => (hasRejection ? setAskReason(true) : save())}
          >
            {t('dialog.save')}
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

/** Placeholder with the footprint of the user card, the info table and one change card. */
function DetailsSkeleton() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3 rounded-panel border border-ink-placeholder/30 p-4">
        <Skeleton className="size-[3.75rem] rounded-full" />
        <Skeleton className="h-5 w-40" />
      </div>
      <section className="rounded-lg border border-ink-placeholder/30 bg-surface p-4">
        <Skeleton className="h-[9.375rem] rounded-[0.9375rem]" />
      </section>
      <section className="flex flex-col gap-3 rounded-lg border border-ink-placeholder/30 bg-surface p-4">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-[9.375rem] rounded-panel" />
      </section>
    </div>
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
        'flex h-[3.125rem] items-center justify-between gap-2 border-s border-line-table px-4 first:border-s-0 odd:border-s-0',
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
  const t = useTranslations('editRequests')
  // Known field keys are translated; unknown ones fall back to the server-provided label.
  const fieldLabel = (change: FieldChange) => {
    const key = `fields.${change.id}` as never
    return t.has(key) ? t(key) : change.label
  }
  const headers = [
    t('dialog.changes.field'),
    t('dialog.changes.previous'),
    t('dialog.changes.next'),
    t('dialog.changes.actions'),
  ]

  return (
    <div className="overflow-hidden rounded-panel border border-line-table">
      <table className="w-full table-fixed border-collapse text-body">
        <thead className="bg-surface-subtle text-ink-strong">
          <tr>
            {headers.map((title) => (
              <th
                key={title}
                scope="col"
                className="h-[3.125rem] border-s border-line-table px-4 text-start font-normal first:border-s-0"
              >
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {request.changes.map((change) => {
            const label = fieldLabel(change)
            return (
              <tr key={change.id} className="border-t border-line-table">
                <td className="h-[3.125rem] px-4">{label}</td>
                <td className="border-s border-line-table px-4 text-center">{change.previous}</td>
                <td className="border-s border-line-table px-4 text-center">{change.next}</td>
                <td className="border-s border-line-table px-3 py-1 text-center">
                  <DecisionControl
                    label={label}
                    saved={change.decision}
                    draft={drafts[change.id]}
                    onChange={(decision) => onDecide(change.id, decision)}
                  />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function ImageBox({ label, src }: { label: string; src: string }) {
  return (
    <figure className="flex flex-col gap-2">
      <figcaption className="text-caption text-ink-strong">{label}</figcaption>
      <div className="flex h-[10.6875rem] items-center justify-center overflow-hidden rounded-2xl border border-dashed border-ink-placeholder px-4 py-2">
        <img src={src} alt={label} className="max-h-full max-w-full object-contain" />
      </div>
    </figure>
  )
}
