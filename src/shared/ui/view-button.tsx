import { ViewIcon } from '@hugeicons/core-free-icons'
import type { ComponentProps } from 'react'
import { Link } from 'react-router'

import { cn } from '@/shared/lib/cn'

import { buttonVariants } from './button'
import { Icon } from './icon'

const viewClass = cn(buttonVariants({ variant: 'secondary', size: 'sm' }), 'w-full gap-2')

/** The "عرض 👁" row action — a link when it navigates, a button when it opens a dialog. */
export function ViewLink({ to, label = 'عرض' }: { to: string; label?: string }) {
  return (
    <Link to={to} className={viewClass}>
      {label}
      <Icon icon={ViewIcon} size={20} />
    </Link>
  )
}

export function ViewButton({
  label = 'عرض',
  className,
  ...props
}: ComponentProps<'button'> & { label?: string }) {
  return (
    <button type="button" className={cn(viewClass, className)} {...props}>
      {label}
      <Icon icon={ViewIcon} size={20} />
    </button>
  )
}
