import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useTranslations } from 'use-intl'
import { z } from 'zod'

import { paths } from '@/app/router/paths'
import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { useFormat, type Formatters } from '@/shared/i18n'
import { Tag } from '@/shared/ui/badge'
import { columnHelperFor, TableCard } from '@/shared/ui/data-table'
import { EmptyState } from '@/shared/ui/empty-state'
import { Panel } from '@/shared/ui/panel'
import { ViewLink } from '@/shared/ui/view-button'

import { sentNominationsQuery } from '../api'
import type { SentNomination } from '../model'
import { useClientId } from './client-context'

const paramsSchema = z.object({ page: z.coerce.number().int().min(1).catch(1).default(1) })

const col = columnHelperFor<SentNomination>()

interface ColumnOptions {
  clientId: string
  t: ReturnType<typeof useTranslations<'clientDetails.sent'>>
  tSource: ReturnType<typeof useTranslations<'lookups.requestSource'>>
  format: Formatters
}

const buildColumns = ({ clientId, t, tSource, format }: ColumnOptions) =>
  col.columns([
    col.accessor('candidateName', { header: t('columns.candidateName') }),
    col.accessor('userType', {
      header: t('columns.userType'),
      cell: (info) => tSource(info.getValue()),
    }),
    col.accessor('sentAt', {
      header: t('columns.sentAt'),
      meta: { cellClassName: 'text-caption whitespace-nowrap' },
      cell: (info) => format.dateTime(info.getValue()),
    }),
    col.accessor('method', {
      header: t('columns.method'),
      cell: () => (
        <Tag tone="brand" size="sm">
          {t('method.vipSearch')}
        </Tag>
      ),
    }),
    col.accessor('membership', {
      header: t('columns.membership'),
      cell: () => (
        <Tag tone="navy" size="sm">
          {t('membership.vipMember')}
        </Tag>
      ),
    }),
    col.accessor('role', { header: t('columns.role'), cell: () => t('role.candidate') }),
    col.display({
      id: 'actions',
      header: t('columns.actions'),
      cell: ({ row }) => (
        <ViewLink
          to={`${paths.support.clientTab(clientId, 'matches')}?q=${encodeURIComponent(row.original.candidateName)}`}
        />
      ),
    }),
  ])

export function SentNominationsTab() {
  const t = useTranslations('clientDetails.sent')
  const tSource = useTranslations('lookups.requestSource')
  const format = useFormat()
  const clientId = useClientId()
  const [params, setParams] = useSearchParamsState(paramsSchema)
  const { data, isPending } = useQuery(sentNominationsQuery(clientId, params.page))

  const columns = useMemo(
    () => buildColumns({ clientId, t, tSource, format }),
    [clientId, t, tSource, format],
  )

  if (!isPending && data?.total === 0) {
    return (
      <Panel className="flex flex-1">
        <EmptyState message={t('empty')} />
      </Panel>
    )
  }

  return (
    <TableCard
      columns={columns}
      data={data}
      isLoading={isPending}
      onPageChange={(page) => setParams({ page })}
      empty={<EmptyState message={t('empty')} />}
    />
  )
}

export { SentNominationsTab as Component }
