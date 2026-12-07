import {
  CheckmarkCircle02Icon,
  CreditCardIcon,
  CustomerSupportIcon,
  Edit02Icon,
  FavouriteIcon,
  Home03Icon,
  RightToLeftListDashIcon,
  SecurityLockIcon,
  SquareLock02Icon,
  UserCircle02Icon,
  UserMultiple02Icon,
} from '@hugeicons/core-free-icons'

import { paths } from '@/app/router/paths'
import type { Messages } from '@/shared/i18n/messages'
import type { IconSvg } from '@/shared/ui/icon'

type NavLabelKey = `support.${keyof Messages['nav']['support']}` | `member.${keyof Messages['nav']['member']}`

export interface NavItem {
  /** Key in `locales/<lang>/nav.json`. */
  labelKey: NavLabelKey
  to: string
  icon: IconSvg
  /** Match only the exact path (for index routes). */
  end?: boolean
  /** Key of a live counter rendered as a green pill (see useNavCounters). */
  counter?: 'pendingNominations'
  /** Item is visible but not yet available to this user. */
  locked?: boolean
  /** Draws attention to a pending step (magenta dot). */
  attention?: boolean
}

export const supportNav: readonly NavItem[] = [
  { labelKey: 'support.home', to: paths.support.home, icon: Home03Icon, end: true },
  { labelKey: 'support.clients', to: paths.support.clients, icon: UserMultiple02Icon },
  {
    labelKey: 'support.nominations',
    to: paths.support.nominations,
    icon: CheckmarkCircle02Icon,
    counter: 'pendingNominations',
  },
  { labelKey: 'support.introductions', to: paths.support.introductions, icon: RightToLeftListDashIcon },
  { labelKey: 'support.editRequests', to: paths.support.editRequests, icon: Edit02Icon },
]

export const memberNav: readonly NavItem[] = [
  { labelKey: 'member.home', to: paths.member.home, icon: Home03Icon, end: true },
  { labelKey: 'member.profile', to: paths.member.profile, icon: UserCircle02Icon },
  { labelKey: 'member.verification', to: paths.member.verification, icon: SecurityLockIcon, attention: true },
  { labelKey: 'member.nominations', to: paths.member.nominations, icon: FavouriteIcon, locked: true },
  { labelKey: 'member.requests', to: paths.member.requests, icon: RightToLeftListDashIcon, locked: true },
  { labelKey: 'member.subscription', to: paths.member.subscription, icon: CreditCardIcon },
  { labelKey: 'member.support', to: paths.member.support, icon: CustomerSupportIcon },
  { labelKey: 'member.password', to: paths.member.password, icon: SquareLock02Icon },
]
