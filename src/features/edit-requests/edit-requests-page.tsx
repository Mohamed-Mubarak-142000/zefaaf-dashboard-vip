import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { PageHeader } from '@/layouts/page-header'
import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { reviewStatusMeta } from '@/shared/config/lookups'
import { formatDateTime } from '@/shared/lib/format'
import { StatusBadge } from '@/shared/ui/badge'
import { columnHelperFor, TableCard } from '@/shared/ui/data-table'
import { EmptyState } from '@/shared/ui/empty-state'
import { Panel } from '@/shared/ui/panel'
import { SegmentedControl } from '@/shared/ui/segmented-control'
import { ViewButton } from '@/shared/ui/view-button'

import {
  editRequestCountsQuery,
  editRequestKindLabel,
  editRequestListQuery,
  editRequestParamsSchema,
  type EditRequest,
} from './api'
import { EditRequestDialog } from './edit-request-dialog'

const statusMeta = {
  ...reviewStatusMeta,
  pending: { label: 'قيد المراجعة', tone: 'warning' as const },
}

const col = columnHelperFor<EditRequest>()

const buildColumns = (onView: (id: string) => void) =>
  col.columns([
    col.accessor((row) => row.user.name, { id: 'name', header: 'الاسم' }),
    col.accessor((row) => row.user.email, {
      id: 'email',
      header: 'البريد الالكتروني',
      cell: (info) => <bdi>{info.getValue()}</bdi>,
    }),
    col.accessor('kind', { header: 'نوع الطلب', cell: (info) => editRequestKindLabel[info.getValue()] }),
    col.accessor('createdAt', {
      header: 'تاريخ الطلب',
      meta: { cellClassName: 'text-caption whitespace-nowrap' },
      cell: (info) => formatDateTime(info.getValue()),
    }),
    col.accessor('status', {
      header: 'الحالة',
      cell: (info) => {
        const meta = statusMeta[info.getValue()]
        return <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
      },
    }),
    col.display({
      id: 'actions',
      header: 'الإجراءات',
      cell: ({ row }) => <ViewButton onClick={() => onView(row.original.id)} />,
    }),
  ])

export function EditRequestsPage() {
  const [params, setParams] = useSearchParamsState(editRequestParamsSchema)
  const [openId, setOpenId] = useState<string | null>(null)
  const list = useQuery(editRequestListQuery(params))
  const { data: counts } = useQuery(editRequestCountsQuery())
  const isEmpty = !list.isPending && list.data?.total === 0

  return (
    <>
      <PageHeader title="طلبات تعديل البيانات" />
      <SegmentedControl
        aria-label="حالة الطلبات"
        tone="accent"
        value={params.status}
        onValueChange={(status) => setParams({ status })}
        options={[
          { value: 'pending', label: 'معلقة', count: counts?.pending ?? 0 },
          { value: 'accepted', label: 'مقبولة', count: counts?.accepted ?? 0 },
          { value: 'rejected', label: 'مرفوضة', count: counts?.rejected ?? 0 },
        ]}
        className="-mt-2"
      />

      {isEmpty ? (
        <Panel className="flex flex-1">
          <EmptyState message="لا توجد طلبات في هذه الفئة." />
        </Panel>
      ) : (
        <TableCard
          columns={buildColumns(setOpenId)}
          data={list.data}
          isLoading={list.isPending}
          onPageChange={(page) => setParams({ page })}
          empty={<EmptyState message="لا توجد طلبات في هذه الفئة." />}
        />
      )}

      <EditRequestDialog requestId={openId} onOpenChange={(open) => !open && setOpenId(null)} />
    </>
  )
}

export { EditRequestsPage as Component }
