import { ArrowUpRight01Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { useTranslations } from 'use-intl'

import { paths } from '@/app/router/paths'
import { Button } from '@/shared/ui/button'
import { Icon } from '@/shared/ui/icon'
import { LoadingRegion } from '@/shared/ui/skeleton'
import { InfoTile, StatGrid } from '@/shared/ui/stat-card'

import { memberOverviewQuery } from './api'
import { MemberHero, MemberHeroSkeleton } from './member-hero'
import { MemberPageHeader } from './member-page-header'
import { PhotoConsentDialog } from './photo-consent-dialog'

export function MemberHomePage() {
  const t = useTranslations('member.home')
  const tNav = useTranslations('nav')
  const tLookups = useTranslations('lookups')
  const { data: overview, isPending } = useQuery(memberOverviewQuery())
  const [consentDismissed, setConsentDismissed] = useState(false)

  const needsVerification = overview && overview.identityStatus !== 'verified'
  const askConsent = Boolean(
    overview?.askPhotoConsent && overview.photoVisibility === 'unset' && !consentDismissed,
  )

  return (
    <>
      <MemberPageHeader title={tNav('member.home')} />

      <div className="flex flex-col gap-4">
        <h2 className="text-subtitle leading-normal font-medium text-ink">{t('welcome')}</h2>
        <p className="text-heading text-ink-muted">{t('intro')}</p>
      </div>

      <LoadingRegion loading={isPending} skeleton={<MemberHeroSkeleton withAction />}>
        {needsVerification ? (
          <MemberHero
            title={t('verify.title')}
            action={
              <Button variant="dark" className="gap-3" asChild>
                <Link to={paths.member.verification}>
                  {t('verify.action')}
                  <Icon icon={ArrowUpRight01Icon} size={24} mirrored />
                </Link>
              </Button>
            }
          >
            <p>{t('verify.body')}</p>
            {overview.documentsSubmitted ? null : (
              <p className="text-heading">{t('verify.documentsMissing')}</p>
            )}
          </MemberHero>
        ) : null}
      </LoadingRegion>

      {isPending || overview ? (
        <StatGrid className="max-lg:grid-cols-1">
          <InfoTile
            tone="pink"
            title={t('tiles.nominations')}
            loading={isPending}
            value={overview?.nominationsCount}
          />
          <InfoTile
            tone="yellow"
            title={t('tiles.identity')}
            loading={isPending}
            value={overview ? tLookups(`identityStatus.${overview.identityStatus}`) : null}
          />
          <InfoTile
            tone="mauve"
            title={t('tiles.service')}
            loading={isPending}
            value={
              !overview
                ? null
                : overview.serviceStatus === 'not_started'
                  ? t('tiles.serviceNotStarted')
                  : tLookups(`serviceStatus.${overview.serviceStatus}`)
            }
          />
        </StatGrid>
      ) : null}

      <PhotoConsentDialog open={askConsent} onOpenChange={(open) => !open && setConsentDismissed(true)} />
    </>
  )
}

export { MemberHomePage as Component }
