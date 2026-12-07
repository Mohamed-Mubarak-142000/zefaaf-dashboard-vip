import { ArrowUpLeft01Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'

import { paths } from '@/app/router/paths'
import { identityStatusMeta, serviceStatusLabel } from '@/features/clients/model'
import { Button } from '@/shared/ui/button'
import { Icon } from '@/shared/ui/icon'
import { Spinner } from '@/shared/ui/spinner'
import { InfoTile, StatGrid } from '@/shared/ui/stat-card'

import { memberOverviewQuery } from './api'
import { MemberHero } from './member-hero'
import { MemberPageHeader } from './member-page-header'
import { PhotoConsentDialog } from './photo-consent-dialog'

export function MemberHomePage() {
  const { data: overview, isPending } = useQuery(memberOverviewQuery())
  const [consentDismissed, setConsentDismissed] = useState(false)

  const needsVerification = overview && overview.identityStatus !== 'verified'
  const askConsent = Boolean(
    overview?.askPhotoConsent && overview.photoVisibility === 'unset' && !consentDismissed,
  )

  return (
    <>
      <MemberPageHeader title="الرئيسية" />

      <div className="flex flex-col gap-4">
        <h2 className="text-subtitle leading-normal font-medium text-ink">مرحبًا بعودتك</h2>
        <p className="text-heading text-ink-muted">
          هذه لوحة التحكم الرئيسية، يمكنك متابعة حسابك وترشيحاتك من هنا.
        </p>
      </div>

      {isPending ? <Spinner className="mx-auto mt-10 size-8 text-brand" /> : null}

      {needsVerification ? (
        <MemberHero
          title="خطوة أخيرة قبل عرض ترشيحاتك"
          action={
            <Button variant="dark" className="gap-3" asChild>
              <Link to={paths.member.verification}>
                تحقق من هويتك الآن
                <Icon icon={ArrowUpLeft01Icon} size={24} />
              </Link>
            </Button>
          }
        >
          <p>
            للاطلاع على الترشيحات التي اختارها لك فريقنا، يجب أولًا التحقق من هويتك، وهي خطوة سريعة وسرية تهدف
            إلى الحفاظ على سلامتك وسلامة جميع أعضاء المنصة.
          </p>
          {overview.documentsSubmitted ? null : (
            <p className="text-heading">
              لم يتم التحقق من هويتك بعد. يُرجى إرسال صورك الآن ليتمكن فريقنا من بدء مراجعتها.
            </p>
          )}
        </MemberHero>
      ) : null}

      {overview ? (
        <StatGrid className="max-lg:grid-cols-1">
          <InfoTile tone="pink" title="إجمالي الترشيحات" value={overview.nominationsCount} />
          <InfoTile
            tone="yellow"
            title="حالة التحقق من الهوية"
            value={identityStatusMeta[overview.identityStatus].label}
          />
          <InfoTile
            tone="mauve"
            title="حالة الخدمة"
            value={
              overview.serviceStatus === 'not_started'
                ? 'لم تبدأ بعد'
                : serviceStatusLabel[overview.serviceStatus]
            }
          />
        </StatGrid>
      ) : null}

      <PhotoConsentDialog open={askConsent} onOpenChange={(open) => !open && setConsentDismissed(true)} />
    </>
  )
}

export { MemberHomePage as Component }
