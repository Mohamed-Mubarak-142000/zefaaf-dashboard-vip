import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useTranslations } from 'use-intl'

import { paths } from '@/app/router/paths'
import { ClientSearchBox } from '@/features/clients/client-search-box'
import { PageHeader } from '@/layouts/page-header'
import { reviewStatusTone, useLookups } from '@/shared/config/lookups'
import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { useFormat } from '@/shared/i18n'
import { StatusBadge } from '@/shared/ui/badge'
import { columnHelperFor, TableCard } from '@/shared/ui/data-table'
import { EmptyState } from '@/shared/ui/empty-state'
import { FilterSelect } from '@/shared/ui/filter-select'
import { Panel } from '@/shared/ui/panel'
import { StatCard, StatGrid, type StatTone } from '@/shared/ui/stat-card'
import { ViewButton } from '@/shared/ui/view-button'

import {
  introductionListQuery,
  introductionParamsSchema,
  introductionStatsQuery,
  introductionStatusFilterValues,
  type IntroductionRequest,
  type IntroductionStats,
} from './api'

const col = columnHelperFor<IntroductionRequest>()

/** Stat cards in Figma order; each links to the list filtered by its status. */
const statCards: { key: keyof IntroductionStats; tone: StatTone }[] = [
  { key: 'pending', tone: 'yellow' },
  { key: 'accepted', tone: 'green' },
  { key: 'rejected', tone: 'pink' },
]

function useIntroductionColumns() {
  const t = useTranslations('introductions')
  const tLookups = useTranslations('lookups')
  const format = useFormat()

  return useMemo(
    () =>
      col.columns([
        col.accessor('requester', { header: t('columns.requester') }),
        col.accessor('candidate', {
          header: t('columns.candidate'),
          meta: { cellClassName: 'text-caption' },
        }),
        col.accessor('source', {
          header: t('columns.source'),
          cell: (info) => tLookups(`requestSource.${info.getValue()}`),
        }),
        col.accessor('createdAt', {
          header: t('columns.createdAt'),
          meta: { cellClassName: 'text-caption whitespace-nowrap' },
          cell: (info) => format.dateTime(info.getValue()),
        }),
        col.accessor('status', {
          header: t('columns.status'),
          cell: (info) => {
            const status = info.getValue()
            return (
              <StatusBadge tone={reviewStatusTone[status]}>{tLookups(`reviewStatus.${status}`)}</StatusBadge>
            )
          },
        }),
        // The introduction detail screen is not designed yet — the action is present but inactive.
        col.display({
          id: 'actions',
          header: t('columns.actions'),
          cell: () => <ViewButton disabled title={t('detailsSoon')} />,
        }),
      ]),
    [t, tLookups, format],
  )
}

export function IntroductionsPage() {
  const t = useTranslations('introductions')
  const tLookups = useTranslations('lookups')
  const { requestSourceOptions, dateRangeOptions } = useLookups()
  const columns = useIntroductionColumns()
  const [params, setParams] = useSearchParamsState(introductionParamsSchema)
  const list = useQuery(introductionListQuery(params))
  const stats = useQuery(introductionStatsQuery())
  const isEmpty = !list.isPending && list.data?.total === 0

  const statusOptions = useMemo(
    () =>
      introductionStatusFilterValues.map((value) => ({
        value,
        label: value === 'all' ? t('filters.allStatuses') : tLookups(`reviewStatus.${value}`),
      })),
    [t, tLookups],
  )
  const sourceOptions = useMemo(
    () => [{ value: 'all' as const, label: t('filters.allSources') }, ...requestSourceOptions],
    [t, requestSourceOptions],
  )

  const emptyMessage = t(`empty.${params.status}`)

  return (
    <>
      <PageHeader title={t('title')} actions={<ClientSearchBox />} />

      <StatGrid>
        {statCards.map(({ key, tone }) => (
          <StatCard
            key={key}
            tone={tone}
            title={t(`stats.${key}.title`)}
            subtitle={t(`stats.${key}.subtitle`)}
            value={stats.data?.[key] ?? '—'}
            loading={stats.isPending}
            to={`${paths.support.introductions}?status=${key}`}
          />
        ))}
      </StatGrid>

      <div className="flex flex-wrap items-end gap-4">
        <FilterSelect
          label={t('filters.status')}
          options={statusOptions}
          value={params.status}
          onValueChange={(status) => setParams({ status })}
        />
        <FilterSelect
          label={t('filters.source')}
          options={sourceOptions}
          value={params.source}
          onValueChange={(source) => setParams({ source })}
        />
        <FilterSelect
          label={t('filters.date')}
          options={dateRangeOptions}
          value={params.range}
          onValueChange={(range) => setParams({ range })}
        />
      </div>

      {isEmpty ? (
        <Panel className="flex flex-1">
          <EmptyState message={emptyMessage} />
        </Panel>
      ) : (
        <TableCard
          columns={columns}
          data={list.data}
          isLoading={list.isPending}
          onPageChange={(page) => setParams({ page })}
          empty={<EmptyState message={emptyMessage} />}
        />
      )}
    </>
  )
}

export { IntroductionsPage as Component }
