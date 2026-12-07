import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'use-intl'

import { paths } from '@/app/router/paths'
import { ClientSearchBox } from '@/features/clients/client-search-box'
import { PageHeader } from '@/layouts/page-header'
import { useFormat } from '@/shared/i18n'
import { EmptyState } from '@/shared/ui/empty-state'
import { Panel } from '@/shared/ui/panel'
import { PersonRow, PersonRowSkeleton } from '@/shared/ui/person-row'
import { LoadingRegion } from '@/shared/ui/skeleton'
import { StatCard, StatGrid, type StatTone } from '@/shared/ui/stat-card'

import { dashboardOverviewQuery, type DashboardOverview } from './api'

type StatKey = keyof DashboardOverview['stats']

/** KPI cards in Figma order; labels come from `dashboard.stats.<key>`. */
const statCards: { key: StatKey; tone: StatTone; to: string }[] = [
  { key: 'totalVip', tone: 'pink', to: paths.support.clients },
  { key: 'activeService', tone: 'blue', to: `${paths.support.clients}?service=active` },
  { key: 'pendingIdentity', tone: 'yellow', to: `${paths.support.clients}?identity=unverified` },
  { key: 'pendingNominations', tone: 'mauve', to: paths.support.nominations },
  { key: 'pendingIntroductions', tone: 'green', to: `${paths.support.introductions}?status=pending` },
]

/** Placeholder rows shown in each panel while the overview loads. */
const SKELETON_ROWS = 6

function PersonListSkeleton() {
  return (
    <ul className="flex flex-col gap-6">
      {Array.from({ length: SKELETON_ROWS }, (_, index) => (
        <li key={index}>
          <PersonRowSkeleton />
        </li>
      ))}
    </ul>
  )
}

export function DashboardPage() {
  const t = useTranslations('dashboard')
  const format = useFormat()
  const { data, isPending } = useQuery(dashboardOverviewQuery())

  return (
    <>
      <PageHeader title={t('title')} actions={<ClientSearchBox />} />

      <StatGrid className="xl:grid-cols-5">
        {statCards.map(({ key, tone, to }) => (
          <StatCard
            key={key}
            tone={tone}
            title={t(`stats.${key}.title`)}
            subtitle={t(`stats.${key}.subtitle`)}
            value={data?.stats[key] ?? '—'}
            loading={isPending}
            to={to}
            className="min-h-[11.6875rem]"
          />
        ))}
      </StatGrid>

      <div className="grid flex-1 gap-6 lg:grid-cols-[597fr_503fr]">
        <Panel className="flex min-h-[40.0625rem] flex-col gap-6">
          <h2 className="text-heading text-ink">{t('awaitingReview.title')}</h2>
          <LoadingRegion loading={isPending} skeleton={<PersonListSkeleton />}>
            {data?.awaitingReview.length ? (
              <ul className="flex flex-col gap-6">
                {data.awaitingReview.map((client) => (
                  <li key={client.id}>
                    <PersonRow
                      name={client.name}
                      meta={t('awaitingReview.bestMatch', { match: format.percent(client.bestMatch) })}
                      to={paths.support.clientTab(client.id, 'matches')}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState message={t('awaitingReview.empty')} />
            )}
          </LoadingRegion>
        </Panel>

        <Panel className="flex min-h-[40.0625rem] flex-col gap-6">
          <h2 className="text-heading text-ink">{t('pendingIntroductions.title')}</h2>
          <LoadingRegion loading={isPending} skeleton={<PersonListSkeleton />}>
            {data?.pendingIntroductions.length ? (
              <ul className="flex flex-col gap-6">
                {data.pendingIntroductions.map((request) => (
                  <li key={request.id}>
                    <PersonRow
                      name={request.requester}
                      meta={t('pendingIntroductions.meta', {
                        candidate: request.candidate,
                        time: format.relative(request.createdAt),
                      })}
                      to={`${paths.support.introductions}?status=pending`}
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState message={t('pendingIntroductions.empty')} />
            )}
          </LoadingRegion>
        </Panel>
      </div>
    </>
  )
}

export { DashboardPage as Component }
