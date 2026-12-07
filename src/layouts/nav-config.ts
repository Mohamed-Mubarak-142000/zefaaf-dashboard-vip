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
import type { IconSvg } from '@/shared/ui/icon'

export interface NavItem {
  label: string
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
  { label: 'الرئيسية', to: paths.support.home, icon: Home03Icon, end: true },
  { label: 'عملاء VIP', to: paths.support.clients, icon: UserMultiple02Icon },
  {
    label: 'الترشيحات المعلقة',
    to: paths.support.nominations,
    icon: CheckmarkCircle02Icon,
    counter: 'pendingNominations',
  },
  { label: 'طلبات التعارف', to: paths.support.introductions, icon: RightToLeftListDashIcon },
  { label: 'طلبات تعديل البيانات', to: paths.support.editRequests, icon: Edit02Icon },
]

export const memberNav: readonly NavItem[] = [
  { label: 'الرئيسية', to: paths.member.home, icon: Home03Icon, end: true },
  { label: 'الملف الشخصي', to: paths.member.profile, icon: UserCircle02Icon },
  { label: 'التحقق من الهوية', to: paths.member.verification, icon: SecurityLockIcon, attention: true },
  { label: 'ترشيحاتك', to: paths.member.nominations, icon: FavouriteIcon, locked: true },
  { label: 'الطلبات', to: paths.member.requests, icon: RightToLeftListDashIcon, locked: true },
  { label: 'الاشتراك', to: paths.member.subscription, icon: CreditCardIcon },
  { label: 'تواصل مع الدعم', to: paths.member.support, icon: CustomerSupportIcon },
  { label: 'تغيير كلمة المرور', to: paths.member.password, icon: SquareLock02Icon },
]
