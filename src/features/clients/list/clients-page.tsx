import { Add01Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { useTranslations } from 'use-intl'

import { paths } from '@/app/router/paths'
import { PageHeader } from '@/layouts/page-header'
import { useLookups } from '@/shared/config/lookups'
import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { Button } from '@/shared/ui/button'
import { TableCard } from '@/shared/ui/data-table'
import { EmptyState } from '@/shared/ui/empty-state'
import { FilterSelect } from '@/shared/ui/filter-select'
import { Icon } from '@/shared/ui/icon'
import { StatCard, StatGrid } from '@/shared/ui/stat-card'

import { clientListQuery, clientStatsQuery } from '../api'
import { ClientSearchBox } from '../client-search-box'
import { clientListParamsSchema } from '../model'
import { AddVipClientDialog } from './add-vip-client-dialog'
import { useClientColumns } from './clients-columns'

const identityFilterValues = ['all', 'verified', 'in_review', 'unverified'] as const
const serviceFilterValues = ['all', 'active', 'awaiting_nomination', 'not_started'] as const

export function ClientsPage() {
  const t = useTranslations('clients.list')
  const { dateRangeOptions } = useLookups()
  const columns = useClientColumns()
  const [params, setParams] = useSearchParamsState(clientListParamsSchema)
  const [addOpen, setAddOpen] = useState(false)
  const list = useQuery(clientListQuery(params))
  const { data: stats, isPending: statsLoading } = useQuery(clientStatsQuery())

  const identityFilter = useMemo(
    () => identityFilterValues.map((value) => ({ value, label: t(`filters.identity.options.${value}`) })),
    [t],
  )
  const serviceFilter = useMemo(
    () => serviceFilterValues.map((value) => ({ value, label: t(`filters.service.options.${value}`) })),
    [t],
  )

  return (
    <>
      <PageHeader title={t('title')} actions={<ClientSearchBox />} />

      <StatGrid>
        <StatCard
          tone="pink"
          title={t('stats.total.title')}
          subtitle={t('stats.total.subtitle')}
          value={stats?.total ?? '—'}
          loading={statsLoading}
          to={paths.support.clients}
        />
        <StatCard
          tone="blue"
          title={t('stats.active.title')}
          subtitle={t('stats.active.subtitle')}
          value={stats?.active ?? '—'}
          loading={statsLoading}
          to={`${paths.support.clients}?service=active`}
        />
        <StatCard
          tone="yellow"
          title={t('stats.pendingIdentity.title')}
          subtitle={t('stats.pendingIdentity.subtitle')}
          value={stats?.pendingIdentity ?? '—'}
          loading={statsLoading}
          to={`${paths.support.clients}?identity=unverified`}
        />
        <StatCard
          tone="green"
          title={t('stats.searching.title')}
          subtitle={t('stats.searching.subtitle')}
          value={stats?.searching ?? '—'}
          loading={statsLoading}
          to={paths.support.nominations}
        />
      </StatGrid>

      <div className="flex flex-wrap items-end gap-4">
        <FilterSelect
          label={t('filters.identity.label')}
          options={identityFilter}
          value={params.identity}
          onValueChange={(identity) => setParams({ identity })}
        />
        <FilterSelect
          label={t('filters.service.label')}
          options={serviceFilter}
          value={params.service}
          onValueChange={(service) => setParams({ service })}
        />
        <FilterSelect
          label={t('filters.range.label')}
          options={dateRangeOptions}
          value={params.range}
          onValueChange={(range) => setParams({ range })}
        />
        <Button className="min-w-[12.5rem] flex-1 gap-3" onClick={() => setAddOpen(true)}>
          <Icon icon={Add01Icon} size={24} />
          {t('addClient')}
        </Button>
      </div>

      <TableCard
        columns={columns}
        data={list.data}
        isLoading={list.isPending}
        onPageChange={(page) => setParams({ page })}
        empty={
          <EmptyState message={params.q ? t('empty.noResults', { query: params.q }) : t('empty.noClients')} />
        }
      />

      <AddVipClientDialog open={addOpen} onOpenChange={setAddOpen} />
    </>
  )
}

export { ClientsPage as Component }
