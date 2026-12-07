import { useQuery } from '@tanstack/react-query'
import { useTranslations } from 'use-intl'

import { Panel } from '@/shared/ui/panel'
import { LoadingRegion } from '@/shared/ui/skeleton'

import { memberOverviewQuery } from './api'
import { MemberHero, MemberHeroSkeleton } from './member-hero'
import { MemberPageHeader } from './member-page-header'

export function SubscriptionPage() {
  const t = useTranslations('member.subscription')
  const tNav = useTranslations('nav')
  const tLookups = useTranslations('lookups.serviceStatus')
  const { data: overview, isPending } = useQuery(memberOverviewQuery())

  return (
    <>
      <MemberPageHeader title={tNav('member.subscription')} />
      <LoadingRegion loading={isPending} skeleton={<MemberHeroSkeleton />}>
        {overview?.serviceStatus === 'not_started' ? (
          <MemberHero title={t('notStarted.title')}>
            <p className="leading-6">{t('notStarted.body')}</p>
          </MemberHero>
        ) : overview ? (
          <Panel>
            <p className="text-heading text-ink">
              {t('serviceStatus', { status: tLookups(overview.serviceStatus) })}
            </p>
          </Panel>
        ) : null}
      </LoadingRegion>
    </>
  )
}

export { SubscriptionPage as Component }
