import { useQuery } from '@tanstack/react-query'

import { serviceStatusLabel } from '@/features/clients/model'
import { Panel } from '@/shared/ui/panel'
import { Spinner } from '@/shared/ui/spinner'

import { memberOverviewQuery } from './api'
import { MemberHero } from './member-hero'
import { MemberPageHeader } from './member-page-header'

export function SubscriptionPage() {
  const { data: overview, isPending } = useQuery(memberOverviewQuery())

  return (
    <>
      <MemberPageHeader title="الاشتراك" />
      {isPending ? (
        <Spinner className="mx-auto mt-10 size-8 text-brand" />
      ) : overview?.serviceStatus === 'not_started' ? (
        <MemberHero title="لم تبدأ خدمتك بعد">
          <p className="leading-6">
            ستبدأ مدة خدمتك (ثلاثة أشهر كاملة) بمجرد استلامك أول ترشيح معتمد من فريق الدعم – الوقت الذي
            يستغرقه التحقق من الهوية والبحث عن أفضل المرشحين لا يُحتسب ضمن مدة خدمتك.
          </p>
        </MemberHero>
      ) : overview ? (
        <Panel>
          <p className="text-heading text-ink">حالة الخدمة: {serviceStatusLabel[overview.serviceStatus]}</p>
        </Panel>
      ) : null}
    </>
  )
}

export { SubscriptionPage as Component }
