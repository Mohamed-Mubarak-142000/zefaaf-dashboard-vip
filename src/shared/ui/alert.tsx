import { InformationCircleIcon } from '@hugeicons/core-free-icons'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

import { Icon, type IconSvg } from './icon'

const alertVariants = cva('flex items-center gap-3', {
  variants: {
    tone: {
      /** Light blue informational note. */
      info: 'bg-info-soft text-info',
      /** Pale pink note (brand). */
      brand: 'bg-brand-soft text-ink',
    },
    shape: {
      rounded: 'rounded-2xl p-3',
      pill: 'rounded-full px-4 py-3',
    },
  },
  defaultVariants: { tone: 'info', shape: 'rounded' },
})

type AlertProps = VariantProps<typeof alertVariants> & {
  title?: ReactNode
  children?: ReactNode
  icon?: IconSvg | null
  className?: string
}

export function Alert({ tone, shape, title, children, icon, className }: AlertProps) {
  const resolvedIcon = icon === undefined ? (tone === 'brand' ? null : InformationCircleIcon) : icon
  return (
    <div role="note" className={cn(alertVariants({ tone, shape }), className)}>
      {resolvedIcon ? <Icon icon={resolvedIcon} size={24} /> : null}
      <div className="flex flex-col gap-1">
        {title ? <p className="text-caption font-medium">{title}</p> : null}
        {children ? <div className="text-caption">{children}</div> : null}
      </div>
    </div>
  )
}
