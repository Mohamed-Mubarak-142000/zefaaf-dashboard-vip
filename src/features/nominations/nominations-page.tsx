import { Calendar02Icon, User03Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'

import { paths } from '@/app/router/paths'
import { ClientSearchBox } from '@/features/clients/client-search-box'
import { PageHeader } from '@/layouts/page-header'
import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { formatRelative } from '@/shared/lib/format'
import { Avatar } from '@/shared/ui/avatar'
import { Tag } from '@/shared/ui/badge'
import { EmptyState } from '@/shared/ui/empty-state'
import { FilterSelect } from '@/shared/ui/filter-select'
import { Icon } from '@/shared/ui/icon'
import { Panel } from '@/shared/ui/panel'
import { ArrowLink } from '@/shared/ui/person-row'
import { Spinner } from '@/shared/ui/spinner'
import { StatCard, StatGrid } from '@/shared/ui/stat-card'

import {
  nominationParamsSchema,
  nominationSortOptions,
  pendingNominationsQuery,
  type PendingNominationGroup,
} from './api'

export function NominationsPage() {
  const [params, setParams] = useSearchParamsState(nominationParamsSchema)
  const { data, isPending } = useQuery(pendingNominationsQuery(params))

  return (
    <>
      <PageHeader title="الترشيحات المعلقة" actions={<ClientSearchBox />} />

      <StatGrid>
        <StatCard
          tone="pink"
          title="عملاء VIP بانتظار المراجعة"
          subtitle="جميع عملاء الخدمة"
          value={data?.stats.clientsAwaiting ?? '—'}
        />
        <StatCard
          tone="yellow"
          title="إجمالي المرشحين المعلّقين"
          subtitle="جميع عملاء الخدمة"
          value={data?.stats.totalPending ?? '—'}
        />
        <StatCard
          tone="mauve"
          title="متوسط لكل عميل"
          subtitle="جميع عملاء الخدمة"
          value={data?.stats.averagePerClient ?? '—'}
        />
      </StatGrid>

      <FilterSelect
        label="ترتيب حسب"
        options={nominationSortOptions}
        value={params.sort}
        onValueChange={(sort) => setParams({ sort })}
      />

      <Panel className="flex flex-1 flex-col">
        {isPending ? (
          <Spinner className="m-auto size-8 text-brand" />
        ) : data?.items.length ? (
          <ul className="grid gap-6 lg:grid-cols-2">
            {data.items.map((group) => (
              <li key={group.clientId}>
                <NominationGroupCard group={group} />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState message="لا توجد ترشيحات معلقة." />
        )}
      </Panel>
    </>
  )
}

function NominationGroupCard({ group }: { group: PendingNominationGroup }) {
  return (
    <article className="flex items-center justify-between gap-4 rounded-card border border-line px-4 py-2.5">
      <div className="flex items-start gap-3">
        <Avatar name={group.clientName} src={group.photoUrl} />
        <div className="flex flex-col gap-2 py-0.5">
          <h3 className="text-heading leading-normal text-ink">{group.clientName}</h3>
          <ul className="flex flex-col gap-3 text-caption text-ink">
            <li className="flex items-center gap-2">
              <Icon icon={User03Icon} size={16} className="text-ink-subtle" />
              {group.pendingCount} مرشح قيد الانتظار
            </li>
            <li className="flex items-center gap-2">
              <Icon icon={Calendar02Icon} size={16} className="text-ink-subtle" />
              اقدم ترشيح معلق: {formatRelative(group.oldestPendingAt)}
            </li>
          </ul>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <Tag tone="navy">افضل تطابق : {group.bestMatch}%</Tag>
        <ArrowLink
          to={paths.support.clientTab(group.clientId, 'matches')}
          label={`مراجعة ترشيحات ${group.clientName}`}
        />
      </div>
    </article>
  )
}

export { NominationsPage as Component }
