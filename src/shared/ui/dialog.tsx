import { CancelCircleIcon } from '@hugeicons/core-free-icons'
import { cva, type VariantProps } from 'class-variance-authority'
import { Dialog as DialogPrimitive } from 'radix-ui'
import type { ComponentProps, ReactNode } from 'react'
import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'

import { Icon } from './icon'

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

const contentVariants = cva(
  'data-[state=open]:animate-in fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden bg-surface shadow-xl outline-none',
  {
    variants: {
      size: {
        sm: 'max-w-[31.125rem] rounded-lg',
        md: 'max-w-[36.125rem] rounded-[2.0625rem]',
        lg: 'max-w-[44.625rem] rounded-panel',
        xl: 'max-w-[54.0625rem] rounded-card',
      },
    },
    defaultVariants: { size: 'lg' },
  },
)

type DialogContentProps = ComponentProps<typeof DialogPrimitive.Content> &
  VariantProps<typeof contentVariants> & {
    /** Accessible title; rendered in the header unless `hideTitle`. */
    title: ReactNode
    hideTitle?: boolean
    description?: ReactNode
  }

export function DialogContent({
  title,
  hideTitle,
  description,
  size,
  className,
  children,
  ...props
}: DialogContentProps) {
  const t = useTranslations('common.actions')
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/60" />
      <DialogPrimitive.Content className={cn(contentVariants({ size }), className)} {...props}>
        <header
          className={cn(
            'flex shrink-0 items-center justify-between px-4',
            hideTitle ? 'h-15' : 'border-b border-line-subtle py-[1.0625rem]',
          )}
        >
          <DialogPrimitive.Title className={cn('text-heading text-ink', hideTitle && 'sr-only')}>
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Close
            aria-label={t('close')}
            className="ms-auto cursor-pointer rounded-full text-ink outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <Icon icon={CancelCircleIcon} size={24} />
          </DialogPrimitive.Close>
        </header>
        {description ? (
          <DialogPrimitive.Description className="sr-only">{description}</DialogPrimitive.Description>
        ) : (
          <DialogPrimitive.Description className="sr-only">{title}</DialogPrimitive.Description>
        )}
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
}

export function DialogBody({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('flex flex-1 flex-col gap-4 overflow-y-auto p-4', className)} {...props} />
}

export function DialogFooter({ className, ...props }: ComponentProps<'footer'>) {
  return (
    <footer
      className={cn(
        'flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-line-divider p-3 sm:gap-6',
        className,
      )}
      {...props}
    />
  )
}
