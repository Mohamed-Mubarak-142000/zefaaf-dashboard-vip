import { cva, type VariantProps } from 'class-variance-authority'
import { Slot } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '@/shared/lib/cn'

import { Spinner } from './spinner'

export const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        /** Filled magenta — main call to action. */
        primary: 'bg-brand text-ink-on-brand hover:bg-brand-hover',
        /** Magenta outline — secondary actions next to a primary one. */
        outline: 'border border-brand text-brand hover:bg-brand-soft',
        /** Pale pink fill with magenta text (e.g. "عرض كحساب عميل"). */
        soft: 'bg-brand-soft text-brand hover:bg-brand-muted',
        /** Charcoal fill (member hero CTA). */
        dark: 'bg-inverse text-ink-on-brand hover:bg-ink-strong',
        /** Neutral bordered row action (e.g. "عرض"). */
        secondary: 'rounded-lg border border-line-control bg-surface text-ink-muted hover:bg-surface-muted',
        /** Solid green row action ("قبول"). */
        positive: 'rounded-lg bg-positive text-white hover:brightness-95',
        /** Tinted red row action ("رفض"). */
        negative: 'rounded-lg bg-negative-soft text-negative hover:brightness-95',
        ghost: 'text-ink hover:bg-surface-muted',
      },
      size: {
        lg: 'h-12 px-4 text-body leading-normal',
        md: 'h-9 px-4 text-body leading-normal',
        sm: 'h-8 gap-1 px-3 text-caption',
        icon: 'size-10 p-2',
      },
    },
    defaultVariants: { variant: 'primary', size: 'lg' },
  },
)

type ButtonProps = ComponentProps<'button'> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }

export function Button({
  className,
  variant,
  size,
  asChild,
  loading,
  disabled,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className)

  // Slot needs exactly one child, so links rendered via `asChild` get no spinner slot.
  if (asChild) {
    return (
      <Slot.Root className={classes} {...props}>
        {children}
      </Slot.Root>
    )
  }

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classes}
      {...props}
    >
      {loading ? <Spinner className="size-4" /> : null}
      {children}
    </button>
  )
}
