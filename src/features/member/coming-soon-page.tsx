import { useLocation } from 'react-router'
import { useTranslations } from 'use-intl'

import { memberNav } from '@/layouts/nav-config'
import { EmptyState } from '@/shared/ui/empty-state'
import { Panel } from '@/shared/ui/panel'

import { MemberPageHeader } from './member-page-header'

/** Member sections that exist in the navigation but have no design yet. */
export function ComingSoonPage() {
  const t = useTranslations('member.comingSoon')
  const tNav = useTranslations('nav')
  const { pathname } = useLocation()
  const item = memberNav.find((entry) => entry.to === pathname)
  const title = item ? tNav(item.labelKey) : t('fallbackTitle')

  return (
    <>
      <MemberPageHeader title={title} />
      <Panel className="flex flex-1">
        <EmptyState message={t('message')} />
      </Panel>
    </>
  )
}

export { ComingSoonPage as Component }
