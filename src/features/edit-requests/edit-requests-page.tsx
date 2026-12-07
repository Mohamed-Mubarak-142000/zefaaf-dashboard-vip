import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useTranslations } from 'use-intl'

import { PageHeader } from '@/layouts/page-header'
import { reviewStatusTone, type ReviewStatus } from '@/shared/config/lookups'
import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { useFormat } from '@/shared/i18n'
import { StatusBadge } from '@/shared/ui/badge'
import { columnHelperFor, TableCard } from '@/shared/ui/data-table'
import { EmptyState } from '@/shared/ui/empty-state'
import { Panel } from '@/shared/ui/panel'
import { SegmentedControl } from '@/shared/ui/segmented-control'
import { LoadingRegion, Skeleton } from '@/shared/ui/skeleton'
import { ViewButton } from '@/shared/ui/view-button'

import {
  editRequestCountsQuery,
  editRequestListQuery,
  editRequestParamsSchema,
  type EditRequest,
} from './api'
import { EditRequestDialog } from './edit-request-dialog'

const col = columnHelperFor<EditRequest>()

const statuses = ['pending', 'accepted', 'rejected'] as const satisfies readonly ReviewStatus[]

function useColumns(onView: (id: string) => void) {
  const t = useTranslations('editRequests')
  const tLookups = useTranslations('lookups.reviewStatus')
  const format = useFormat()

  return useMemo(
    () =>
      col.columns([
        col.accessor((row) => row.user.name, { id: 'name', header: t('columns.name') }),
        col.accessor((row) => row.user.email, {
          id: 'email',
          header: t('columns.email'),
          cell: (info) => <bdi>{info.getValue()}</bdi>,
        }),
        col.accessor('kind', { header: t('columns.kind'), cell: (info) => t(`kind.${info.getValue()}`) }),
        col.accessor('createdAt', {
          header: t('columns.createdAt'),
          meta: { cellClassName: 'text-caption whitespace-nowrap' },
          cell: (info) => format.dateTime(info.getValue()),
        }),
        col.accessor('status', {
          header: t('columns.status'),
          cell: (info) => {
            const status = info.getValue()
            // "Pending" is worded "under review" in this feature.
            const label = status === 'pending' ? t('status.pending') : tLookups(status)
            return <StatusBadge tone={reviewStatusTone[status]}>{label}</StatusBadge>
          },
        }),
        col.display({
          id: 'actions',
          header: t('columns.actions'),
          cell: ({ row }) => <ViewButton onClick={() => onView(row.original.id)} />,
        }),
      ]),
    [t, tLookups, format, onView],
  )
}

export function EditRequestsPage() {
  const t = useTranslations('editRequests')
  const [params, setParams] = useSearchParamsState(editRequestParamsSchema)
  const [openId, setOpenId] = useState<string | null>(null)
  const list = useQuery(editRequestListQuery(params))
  const counts = useQuery(editRequestCountsQuery())
  const columns = useColumns(setOpenId)
  const isEmpty = !list.isPending && list.data?.total === 0

  return (
    <>
      <PageHeader title={t('title')} />
      <LoadingRegion loading={counts.isPending} skeleton={<StatusTabsSkeleton />} className="-mt-2 w-fit">
        <SegmentedControl
          aria-label={t('tabs.label')}
          tone="accent"
          value={params.status}
          onValueChange={(status) => setParams({ status })}
          options={statuses.map((status) => ({
            value: status,
            label: t(`tabs.${status}`),
            count: counts.data?.[status] ?? 0,
          }))}
          className="-mt-2"
        />
      </LoadingRegion>

      {isEmpty ? (
        <Panel className="flex flex-1">
          <EmptyState message={t('empty')} />
        </Panel>
      ) : (
        <TableCard
          columns={columns}
          data={list.data}
          isLoading={list.isPending}
          onPageChange={(page) => setParams({ page })}
          empty={<EmptyState message={t('empty')} />}
        />
      )}

      <EditRequestDialog requestId={openId} onOpenChange={(open) => !open && setOpenId(null)} />
    </>
  )
}

/** Same footprint as the status SegmentedControl (p-2 track, 33px pills). */
function StatusTabsSkeleton() {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-surface p-2">
      {['w-[5.25rem]', 'w-[5.75rem]', 'w-[5.5rem]'].map((width) => (
        <Skeleton key={width} className={`h-[2.0625rem] rounded-full ${width}`} />
      ))}
    </div>
  )
}

export { EditRequestsPage as Component }
