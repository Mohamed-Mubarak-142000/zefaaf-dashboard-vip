import { Add01Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'

import { paths } from '@/app/router/paths'
import { PageHeader } from '@/layouts/page-header'
import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { dateRangeOptions } from '@/shared/config/lookups'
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
import { clientColumns } from './clients-columns'

const identityFilter = [
  { value: 'all', label: 'جميع الحالات' },
  { value: 'verified', label: 'موثق' },
  { value: 'in_review', label: 'قيد المراجعة' },
  { value: 'unverified', label: 'غير موثق' },
] as const

const serviceFilter = [
  { value: 'all', label: 'جميع الحالات' },
  { value: 'active', label: 'نشطة' },
  { value: 'awaiting_nomination', label: 'بانتظار الترشيح' },
  { value: 'not_started', label: 'لم تبدأ بعد' },
] as const

export function ClientsPage() {
  const [params, setParams] = useSearchParamsState(clientListParamsSchema)
  const [addOpen, setAddOpen] = useState(false)
  const list = useQuery(clientListQuery(params))
  const { data: stats } = useQuery(clientStatsQuery())

  return (
    <>
      <PageHeader title="عملاء VIP" actions={<ClientSearchBox />} />

      <StatGrid>
        <StatCard
          tone="pink"
          title="اجمالى عملاء VIP"
          subtitle="جميع عملاء الخدمة"
          value={stats?.total ?? '—'}
          to={paths.support.clients}
        />
        <StatCard
          tone="blue"
          title="خدمة نشطة"
          subtitle="طلبات قيد المتابعة"
          value={stats?.active ?? '—'}
          to={`${paths.support.clients}?service=active`}
        />
        <StatCard
          tone="yellow"
          title="بانتظار توثيق الهوية"
          subtitle="توثيق غير مكتمل"
          value={stats?.pendingIdentity ?? '—'}
          to={`${paths.support.clients}?identity=unverified`}
        />
        <StatCard
          tone="green"
          title="بحث قيد التنفيذ"
          subtitle="جاري البحث"
          value={stats?.searching ?? '—'}
          to={paths.support.nominations}
        />
      </StatGrid>

      <div className="flex flex-wrap items-end gap-4">
        <FilterSelect
          label="حالة الهوية"
          options={identityFilter}
          value={params.identity}
          onValueChange={(identity) => setParams({ identity })}
        />
        <FilterSelect
          label="حالات الخدمة"
          options={serviceFilter}
          value={params.service}
          onValueChange={(service) => setParams({ service })}
        />
        <FilterSelect
          label="الاحدث"
          options={dateRangeOptions}
          value={params.range}
          onValueChange={(range) => setParams({ range })}
        />
        <Button className="min-w-[200px] flex-1 gap-3" onClick={() => setAddOpen(true)}>
          <Icon icon={Add01Icon} size={24} />
          إضافة عميل يدويا
        </Button>
      </div>

      <TableCard
        columns={clientColumns}
        data={list.data}
        isLoading={list.isPending}
        onPageChange={(page) => setParams({ page })}
        empty={<EmptyState message={params.q ? `لا توجد نتائج لـ "${params.q}".` : 'لا يوجد عملاء بعد.'} />}
      />

      <AddVipClientDialog open={addOpen} onOpenChange={setAddOpen} />
    </>
  )
}

export { ClientsPage as Component }
