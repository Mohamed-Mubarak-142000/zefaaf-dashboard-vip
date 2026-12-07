import { useLocation } from 'react-router'

import { memberNav } from '@/layouts/nav-config'
import { EmptyState } from '@/shared/ui/empty-state'
import { Panel } from '@/shared/ui/panel'

import { MemberPageHeader } from './member-page-header'

/** Member sections that exist in the navigation but have no design yet. */
export function ComingSoonPage() {
  const { pathname } = useLocation()
  const title = memberNav.find((item) => item.to === pathname)?.label ?? 'قريباً'

  return (
    <>
      <MemberPageHeader title={title} />
      <Panel className="flex flex-1">
        <EmptyState message="هذا القسم قيد التطوير وسيتوفر قريباً." />
      </Panel>
    </>
  )
}

export { ComingSoonPage as Component }
