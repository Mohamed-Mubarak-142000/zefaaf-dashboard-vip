import { useQuery } from '@tanstack/react-query'
import { z } from 'zod'

import { paths } from '@/app/router/paths'
import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { labelOf, requestSourceOptions } from '@/shared/config/lookups'
import { formatDateTime } from '@/shared/lib/format'
import { Tag } from '@/shared/ui/badge'
import { columnHelperFor, TableCard } from '@/shared/ui/data-table'
import { EmptyState } from '@/shared/ui/empty-state'
import { Panel } from '@/shared/ui/panel'
import { ViewLink } from '@/shared/ui/view-button'

import { sentNominationsQuery } from '../api'
import type { SentNomination } from '../model'
import { useClient } from './client-context'

const paramsSchema = z.object({ page: z.coerce.number().int().min(1).catch(1).default(1) })

const col = columnHelperFor<SentNomination>()

const buildColumns = (clientId: string) =>
  col.columns([
    col.accessor('candidateName', { header: 'اسم المرشح' }),
    col.accessor('userType', {
      header: 'نوع المستخدم',
      cell: (info) => labelOf(requestSourceOptions, info.getValue()),
    }),
    col.accessor('sentAt', {
      header: 'تاريخ الإرسال',
      meta: { cellClassName: 'text-caption whitespace-nowrap' },
      cell: (info) => formatDateTime(info.getValue()),
    }),
    col.accessor('method', {
      header: 'طريقة الإرسال',
      cell: () => (
        <Tag tone="brand" size="sm">
          Vip search
        </Tag>
      ),
    }),
    col.accessor('membership', {
      header: 'نوع العضوية',
      cell: () => (
        <Tag tone="navy" size="sm">
          عضو ال vip
        </Tag>
      ),
    }),
    col.accessor('role', { header: 'صفة المستخدم', cell: () => 'مرشح' }),
    col.display({
      id: 'actions',
      header: 'الإجراءات',
      cell: ({ row }) => (
        <ViewLink
          to={`${paths.support.clientTab(clientId, 'matches')}?q=${encodeURIComponent(row.original.candidateName)}`}
        />
      ),
    }),
  ])

export function SentNominationsTab() {
  const client = useClient()
  const [params, setParams] = useSearchParamsState(paramsSchema)
  const { data, isPending } = useQuery(sentNominationsQuery(client.id, params.page))

  if (!isPending && data?.total === 0) {
    return (
      <Panel className="flex flex-1">
        <EmptyState message="لم يتم إرسال أي ترشيحات لهذا العميل بعد." />
      </Panel>
    )
  }

  return (
    <TableCard
      columns={buildColumns(client.id)}
      data={data}
      isLoading={isPending}
      onPageChange={(page) => setParams({ page })}
      empty={<EmptyState message="لم يتم إرسال أي ترشيحات لهذا العميل بعد." />}
    />
  )
}

export { SentNominationsTab as Component }
