import { useQuery } from '@tanstack/react-query'

import { paths } from '@/app/router/paths'
import { ClientSearchBox } from '@/features/clients/client-search-box'
import { PageHeader } from '@/layouts/page-header'
import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { dateRangeOptions, labelOf, requestSourceOptions, reviewStatusMeta } from '@/shared/config/lookups'
import { formatDateTime } from '@/shared/lib/format'
import { StatusBadge } from '@/shared/ui/badge'
import { columnHelperFor, TableCard } from '@/shared/ui/data-table'
import { EmptyState } from '@/shared/ui/empty-state'
import { FilterSelect } from '@/shared/ui/filter-select'
import { Panel } from '@/shared/ui/panel'
import { StatCard, StatGrid } from '@/shared/ui/stat-card'
import { ViewButton } from '@/shared/ui/view-button'

import {
  introductionListQuery,
  introductionParamsSchema,
  introductionStatsQuery,
  type IntroductionRequest,
} from './api'

const statusFilter = [
  { value: 'all', label: 'جميع الحالات' },
  { value: 'pending', label: 'معلق' },
  { value: 'accepted', label: 'مقبول' },
  { value: 'rejected', label: 'مرفوض' },
] as const

const sourceFilter = [{ value: 'all', label: 'الجميع' }, ...requestSourceOptions] as const

const emptyMessage: Record<(typeof statusFilter)[number]['value'], string> = {
  all: 'لا توجد طلبات تعارف.',
  pending: 'لا توجد طلبات تعارف معلّقة.',
  accepted: 'لا توجد طلبات تعارف مقبولة.',
  rejected: 'لا توجد طلبات تعارف مرفوضة.',
}

const col = columnHelperFor<IntroductionRequest>()

const columns = col.columns([
  col.accessor('requester', { header: 'مقدم الطلب' }),
  col.accessor('candidate', { header: 'المرشح', meta: { cellClassName: 'text-caption' } }),
  col.accessor('source', {
    header: 'نوع الطلب',
    cell: (info) => labelOf(requestSourceOptions, info.getValue()),
  }),
  col.accessor('createdAt', {
    header: 'تاريخ الطلب',
    meta: { cellClassName: 'text-caption whitespace-nowrap' },
    cell: (info) => formatDateTime(info.getValue()),
  }),
  col.accessor('status', {
    header: 'حالة الطلب',
    cell: (info) => {
      const meta = reviewStatusMeta[info.getValue()]
      return <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
    },
  }),
  // The introduction detail screen is not designed yet — the action is present but inactive.
  col.display({
    id: 'actions',
    header: 'الإجراءات',
    cell: () => <ViewButton disabled title="تفاصيل الطلب ستتوفر قريباً" />,
  }),
])

export function IntroductionsPage() {
  const [params, setParams] = useSearchParamsState(introductionParamsSchema)
  const list = useQuery(introductionListQuery(params))
  const { data: stats } = useQuery(introductionStatsQuery())
  const isEmpty = !list.isPending && list.data?.total === 0

  return (
    <>
      <PageHeader title="طلبات التعارف" actions={<ClientSearchBox />} />

      <StatGrid>
        <StatCard
          tone="yellow"
          title="الطلبات المعلقة"
          subtitle="جميع الطلبات المعلقة"
          value={stats?.pending ?? '—'}
          to={`${paths.support.introductions}?status=pending`}
        />
        <StatCard
          tone="green"
          title="الطلبات المقبولة"
          subtitle="جميع الطلبات المقبولة"
          value={stats?.accepted ?? '—'}
          to={`${paths.support.introductions}?status=accepted`}
        />
        <StatCard
          tone="pink"
          title="الطلبات المرفوضة"
          subtitle="جميع الطلبات المرفوضة"
          value={stats?.rejected ?? '—'}
          to={`${paths.support.introductions}?status=rejected`}
        />
      </StatGrid>

      <div className="flex flex-wrap items-end gap-4">
        <FilterSelect
          label="حالة الطلب"
          options={statusFilter}
          value={params.status}
          onValueChange={(status) => setParams({ status })}
        />
        <FilterSelect
          label="نوع الطلب"
          options={sourceFilter}
          value={params.source}
          onValueChange={(source) => setParams({ source })}
        />
        <FilterSelect
          label="تاريخ الطلب"
          options={dateRangeOptions}
          value={params.range}
          onValueChange={(range) => setParams({ range })}
        />
      </div>

      {isEmpty ? (
        <Panel className="flex flex-1">
          <EmptyState message={emptyMessage[params.status]} />
        </Panel>
      ) : (
        <TableCard
          columns={columns}
          data={list.data}
          isLoading={list.isPending}
          onPageChange={(page) => setParams({ page })}
          empty={<EmptyState message={emptyMessage[params.status]} />}
        />
      )}
    </>
  )
}

export { IntroductionsPage as Component }
