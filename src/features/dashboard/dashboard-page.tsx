import { useQuery } from '@tanstack/react-query'

import { paths } from '@/app/router/paths'
import { ClientSearchBox } from '@/features/clients/client-search-box'
import { PageHeader } from '@/layouts/page-header'
import { formatRelative } from '@/shared/lib/format'
import { EmptyState } from '@/shared/ui/empty-state'
import { Panel } from '@/shared/ui/panel'
import { PersonRow } from '@/shared/ui/person-row'
import { Spinner } from '@/shared/ui/spinner'
import { StatCard, StatGrid } from '@/shared/ui/stat-card'

import { dashboardOverviewQuery } from './api'

export function DashboardPage() {
  const { data, isPending } = useQuery(dashboardOverviewQuery())
  const stats = data?.stats

  return (
    <>
      <PageHeader title="الصفحة الرئيسية" actions={<ClientSearchBox />} />

      <StatGrid>
        <StatCard
          tone="pink"
          title="اجمالى عملاء VIP"
          subtitle="جميع عملاء الخدمة"
          value={stats?.totalVip ?? '—'}
          to={paths.support.clients}
          className="min-h-[187px]"
        />
        <StatCard
          tone="blue"
          title="خدمة نشطة"
          subtitle="طلبات قيد المتابعة"
          value={stats?.activeService ?? '—'}
          to={`${paths.support.clients}?service=active`}
          className="min-h-[187px]"
        />
        <StatCard
          tone="yellow"
          title="بانتظار توثيق الهوية"
          subtitle="توثيق غير مكتمل"
          value={stats?.pendingIdentity ?? '—'}
          to={`${paths.support.clients}?identity=unverified`}
          className="min-h-[187px]"
        />
        <StatCard
          tone="mauve"
          title="ترشيحات معلقة"
          subtitle="بانتظار المراجعة"
          value={stats?.pendingNominations ?? '—'}
          to={paths.support.nominations}
          className="min-h-[187px]"
        />
        <StatCard
          tone="green"
          title="طلبات تعارف معلقة"
          subtitle="بانتظار الرد"
          value={stats?.pendingIntroductions ?? '—'}
          to={`${paths.support.introductions}?status=pending`}
          className="min-h-[187px]"
        />
      </StatGrid>

      <div className="grid flex-1 gap-6 lg:grid-cols-[597fr_503fr]">
        <Panel className="flex min-h-[641px] flex-col gap-6">
          <h2 className="text-heading text-ink">عملاء بانتظار مراجعة الترشيحات</h2>
          {isPending ? (
            <Spinner className="m-auto text-brand" />
          ) : data?.awaitingReview.length ? (
            <ul className="flex flex-col gap-6">
              {data.awaitingReview.map((client) => (
                <li key={client.id}>
                  <PersonRow
                    name={client.name}
                    meta={`افضل تطابق : ${client.bestMatch}%`}
                    to={paths.support.clientTab(client.id, 'matches')}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message="لا يوجد عملاء بانتظار المراجعة." />
          )}
        </Panel>

        <Panel className="flex min-h-[641px] flex-col gap-6">
          <h2 className="text-heading text-ink">طلبات تعارف بانتظار المراجعة</h2>
          {isPending ? (
            <Spinner className="m-auto text-brand" />
          ) : data?.pendingIntroductions.length ? (
            <ul className="flex flex-col gap-6">
              {data.pendingIntroductions.map((request) => (
                <li key={request.id}>
                  <PersonRow
                    name={request.requester}
                    meta={`${request.candidate} · ${formatRelative(request.createdAt)}`}
                    to={`${paths.support.introductions}?status=pending`}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message="لا توجد طلبات تعارف معلّقة." />
          )}
        </Panel>
      </div>
    </>
  )
}

export { DashboardPage as Component }
