import { CancelCircleIcon, CheckmarkCircle02Icon, Loading03Icon } from '@hugeicons/core-free-icons'
import { cva, type VariantProps } from 'class-variance-authority'
import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

import { Icon, type IconSvg } from './icon'

/* ------------------------------------------------------------------------------------------------
 * StatusBadge — the tri-state pill used in every table (مقبول / معلق / مرفوض, موثق / قيد المراجعة…)
 * ----------------------------------------------------------------------------------------------*/

export type StatusTone = 'success' | 'warning' | 'danger'

const statusStyles: Record<StatusTone, { className: string; icon: IconSvg }> = {
  success: { className: 'bg-success-soft text-success', icon: CheckmarkCircle02Icon },
  warning: { className: 'bg-warning-soft text-warning', icon: Loading03Icon },
  danger: { className: 'bg-danger-soft text-danger', icon: CancelCircleIcon },
}

export function StatusBadge({ tone, children }: { tone: StatusTone; children: ReactNode }) {
  const { className, icon } = statusStyles[tone]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-body leading-normal whitespace-nowrap',
        className,
      )}
    >
      {children}
      <Icon icon={icon} size={10} strokeWidth={2} />
    </span>
  )
}

/* ------------------------------------------------------------------------------------------------
 * Tag — flat pill with no icon (counters, membership type, info chips).
 * ----------------------------------------------------------------------------------------------*/

export const tagVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full leading-normal whitespace-nowrap',
  {
    variants: {
      tone: {
        brand: 'bg-brand-muted text-brand',
        navy: 'bg-navy-soft text-navy',
        neutral: 'bg-chip text-ink',
        soft: 'bg-brand-soft text-ink',
        counter: 'bg-counter-soft text-counter',
        muted: 'bg-tag text-ink-subtle',
      },
      size: {
        xs: 'px-2 py-1 text-label',
        sm: 'px-2 py-0.5 text-body',
        md: 'px-3 py-1.5 text-body',
        lg: 'px-3 py-2 text-body',
      },
    },
    defaultVariants: { tone: 'neutral', size: 'md' },
  },
)

type TagProps = ComponentProps<'span'> &
  VariantProps<typeof tagVariants> & {
    icon?: IconSvg
  }

export function Tag({ tone, size, icon, className, children, ...props }: TagProps) {
  return (
    <span className={cn(tagVariants({ tone, size }), className)} {...props}>
      {icon ? <Icon icon={icon} size={24} /> : null}
      {children}
    </span>
  )
}
