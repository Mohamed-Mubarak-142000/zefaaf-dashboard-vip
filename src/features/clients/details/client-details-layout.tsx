import { User03Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { Link, Outlet, useParams } from 'react-router'

import { paths } from '@/app/router/paths'
import { PageHeader } from '@/layouts/page-header'
import { Button } from '@/shared/ui/button'
import { EmptyState } from '@/shared/ui/empty-state'
import { Icon } from '@/shared/ui/icon'
import { Spinner } from '@/shared/ui/spinner'
import { TabNav } from '@/shared/ui/tab-nav'

import { clientDetailQuery } from '../api'
import type { ClientOutletContext } from './client-context'
import { ClientHeaderCard } from './client-header-card'

export function ClientDetailsLayout() {
  const { clientId = '' } = useParams()
  const { data: client, isPending, isError } = useQuery(clientDetailQuery(clientId))

  const tabs = [
    { to: paths.support.clientTab(clientId, 'profile'), label: 'الملف و الهوية' },
    { to: paths.support.clientTab(clientId, 'preferences'), label: 'البيانات و التفضيلات' },
    { to: paths.support.clientTab(clientId, 'search'), label: 'البحث عن المرشحين' },
    { to: paths.support.clientTab(clientId, 'matches'), label: 'نتائج المطابقة' },
    { to: paths.support.clientTab(clientId, 'sent'), label: 'الترشيحات المرسلة' },
  ]

  return (
    <>
      <PageHeader
        title="تفاصيل العميل"
        actions={
          <Button variant="soft" className="gap-3" asChild>
            <Link to={paths.member.home}>
              عرض كحساب عميل
              <Icon icon={User03Icon} size={24} />
            </Link>
          </Button>
        }
      />

      {isPending ? (
        <Spinner className="m-auto size-8 text-brand" />
      ) : isError || !client ? (
        <EmptyState message="تعذر العثور على هذا العميل." />
      ) : (
        <>
          <ClientHeaderCard client={client} />
          <TabNav items={tabs} />
          <Outlet context={{ client } satisfies ClientOutletContext} />
        </>
      )}
    </>
  )
}

export { ClientDetailsLayout as Component }
