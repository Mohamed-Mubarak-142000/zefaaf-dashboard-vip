import { ViewIcon } from '@hugeicons/core-free-icons'
import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'

import { buttonVariants } from './button'
import { Icon } from './icon'

const viewClass = cn(buttonVariants({ variant: 'secondary', size: 'sm' }), 'w-full gap-2')

/** The "View 👁" row action — a link when it navigates, a button when it opens a dialog. */
export function ViewLink({ to, label }: { to: string; label?: string }) {
  const t = useTranslations('common.actions')
  return (
    <Link to={to} className={viewClass}>
      {label ?? t('view')}
      <Icon icon={ViewIcon} size={20} />
    </Link>
  )
}

export function ViewButton({ label, className, ...props }: ComponentProps<'button'> & { label?: string }) {
  const t = useTranslations('common.actions')
  return (
    <button type="button" className={cn(viewClass, className)} {...props}>
      {label ?? t('view')}
      <Icon icon={ViewIcon} size={20} />
    </button>
  )
}
