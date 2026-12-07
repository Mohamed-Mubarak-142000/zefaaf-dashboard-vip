import { User03Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { Link, Outlet, useParams } from 'react-router'
import { useTranslations } from 'use-intl'

import { paths } from '@/app/router/paths'
import { PageHeader } from '@/layouts/page-header'
import { Button } from '@/shared/ui/button'
import { EmptyState } from '@/shared/ui/empty-state'
import { Icon } from '@/shared/ui/icon'
import { TabNav } from '@/shared/ui/tab-nav'

import { clientDetailQuery } from '../api'
import type { ClientOutletContext } from './client-context'
import { ClientHeaderCard, ClientHeaderCardSkeleton } from './client-header-card'

export function ClientDetailsLayout() {
  const t = useTranslations('clientDetails')
  const { clientId = '' } = useParams()
  const { data: client, isPending, isError } = useQuery(clientDetailQuery(clientId))

  const tabs = [
    { to: paths.support.clientTab(clientId, 'profile'), label: t('tabs.profile') },
    { to: paths.support.clientTab(clientId, 'preferences'), label: t('tabs.preferences') },
    { to: paths.support.clientTab(clientId, 'search'), label: t('tabs.search') },
    { to: paths.support.clientTab(clientId, 'matches'), label: t('tabs.matches') },
    { to: paths.support.clientTab(clientId, 'sent'), label: t('tabs.sent') },
  ]

  return (
    <>
      <PageHeader
        title={t('title')}
        actions={
          <Button variant="soft" className="gap-3" asChild>
            <Link to={paths.member.home}>
              {t('viewAsClient')}
              <Icon icon={User03Icon} size={24} />
            </Link>
          </Button>
        }
      />

      {!isPending && (isError || !client) ? (
        <EmptyState message={t('notFound')} />
      ) : (
        <>
          {client ? <ClientHeaderCard client={client} /> : <ClientHeaderCardSkeleton />}
          <TabNav items={tabs} />
          <Outlet context={{ clientId, client } satisfies ClientOutletContext} />
        </>
      )}
    </>
  )
}

export { ClientDetailsLayout as Component }
