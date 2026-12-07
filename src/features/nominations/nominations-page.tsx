import { Calendar02Icon, User03Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useTranslations } from 'use-intl'

import { paths } from '@/app/router/paths'
import { ClientSearchBox } from '@/features/clients/client-search-box'
import { PageHeader } from '@/layouts/page-header'
import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { useFormat } from '@/shared/i18n'
import { Avatar } from '@/shared/ui/avatar'
import { Tag } from '@/shared/ui/badge'
import { EmptyState } from '@/shared/ui/empty-state'
import { FilterSelect } from '@/shared/ui/filter-select'
import { Icon } from '@/shared/ui/icon'
import { Panel } from '@/shared/ui/panel'
import { ArrowLink } from '@/shared/ui/person-row'
import { LoadingRegion, Skeleton } from '@/shared/ui/skeleton'
import { StatCard, StatGrid } from '@/shared/ui/stat-card'

import {
  nominationParamsSchema,
  nominationSortValues,
  pendingNominationsQuery,
  type PendingNominationGroup,
} from './api'

/** Placeholder cards shown while the groups load (three rows of two on desktop). */
const SKELETON_CARDS = 6

export function NominationsPage() {
  const t = useTranslations('nominations')
  const format = useFormat()
  const [params, setParams] = useSearchParamsState(nominationParamsSchema)
  const { data, isPending } = useQuery(pendingNominationsQuery(params))

  const sortOptions = useMemo(
    () => nominationSortValues.map((value) => ({ value, label: t(`sort.${value}`) })),
    [t],
  )

  return (
    <>
      <PageHeader title={t('title')} actions={<ClientSearchBox />} />

      <StatGrid>
        <StatCard
          tone="pink"
          title={t('stats.clientsAwaiting.title')}
          subtitle={t('stats.clientsAwaiting.subtitle')}
          value={data?.stats.clientsAwaiting ?? '—'}
          loading={isPending}
        />
        <StatCard
          tone="yellow"
          title={t('stats.totalPending.title')}
          subtitle={t('stats.totalPending.subtitle')}
          value={data?.stats.totalPending ?? '—'}
          loading={isPending}
        />
        <StatCard
          tone="mauve"
          title={t('stats.averagePerClient.title')}
          subtitle={t('stats.averagePerClient.subtitle')}
          value={data ? format.number(data.stats.averagePerClient) : '—'}
          loading={isPending}
        />
      </StatGrid>

      <FilterSelect
        label={t('sort.label')}
        options={sortOptions}
        value={params.sort}
        onValueChange={(sort) => setParams({ sort })}
      />

      <Panel className="flex flex-1 flex-col">
        <LoadingRegion
          loading={isPending}
          skeleton={
            <ul className="grid gap-6 lg:grid-cols-2">
              {Array.from({ length: SKELETON_CARDS }, (_, index) => (
                <li key={index}>
                  <NominationGroupCardSkeleton />
                </li>
              ))}
            </ul>
          }
        >
          {data?.items.length ? (
            <ul className="grid gap-6 lg:grid-cols-2">
              {data.items.map((group) => (
                <li key={group.clientId}>
                  <NominationGroupCard group={group} />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message={t('empty')} />
          )}
        </LoadingRegion>
      </Panel>
    </>
  )
}

function NominationGroupCard({ group }: { group: PendingNominationGroup }) {
  const t = useTranslations('nominations.card')
  const format = useFormat()
  return (
    <article className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-line px-4 py-2.5">
      <div className="flex min-w-0 items-start gap-3">
        <Avatar name={group.clientName} src={group.photoUrl} />
        <div className="flex flex-col gap-2 py-0.5">
          <h3 className="text-heading leading-normal text-ink">{group.clientName}</h3>
          <ul className="flex flex-col gap-3 text-caption text-ink">
            <li className="flex items-center gap-2">
              <Icon icon={User03Icon} size={16} className="text-ink-subtle" />
              {t('pendingCount', {
                count: group.pendingCount,
                countLabel: format.number(group.pendingCount),
              })}
            </li>
            <li className="flex items-center gap-2">
              <Icon icon={Calendar02Icon} size={16} className="text-ink-subtle" />
              {t('oldestPending', { time: format.relative(group.oldestPendingAt) })}
            </li>
          </ul>
        </div>
      </div>
      <div className="ms-auto flex items-center gap-4">
        <Tag tone="navy">{t('bestMatch', { match: format.percent(group.bestMatch) })}</Tag>
        <ArrowLink
          to={paths.support.clientTab(group.clientId, 'matches')}
          label={t('review', { name: group.clientName })}
        />
      </div>
    </article>
  )
}

/** Same box model as NominationGroupCard: avatar, name + two caption lines, match tag and arrow. */
function NominationGroupCardSkeleton() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-line px-4 py-2.5">
      <div className="flex min-w-0 items-start gap-3">
        <Skeleton className="size-14 shrink-0 rounded-full" />
        <div className="flex flex-col gap-2 py-0.5">
          <Skeleton className="my-1 h-4 w-32" />
          <div className="flex flex-col gap-3">
            {['w-36', 'w-44'].map((width) => (
              <div key={width} className="flex h-[1.2rem] items-center gap-2">
                <Skeleton className="size-4 rounded-full" />
                <Skeleton className={`h-3 ${width}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="ms-auto flex items-center gap-4">
        <Skeleton className="h-[2.0625rem] w-28 rounded-full" />
        <Skeleton className="size-10 shrink-0 rounded-full" />
      </div>
    </div>
  )
}

export { NominationsPage as Component }
