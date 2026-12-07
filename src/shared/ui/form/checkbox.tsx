import { Tick02Icon } from '@hugeicons/core-free-icons'
import { Checkbox as CheckboxPrimitive } from 'radix-ui'
import type { ComponentProps } from 'react'

import { cn } from '@/shared/lib/cn'

import { Icon } from '../icon'

/** 24px box; checked state is an 18px magenta square with a white tick (Figma "Checkbox"). */
export function Checkbox({ className, ...props }: ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      className={cn(
        'flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-line-control bg-surface outline-none focus-visible:ring-2 focus-visible:ring-brand/40 data-[state=checked]:border-transparent',
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator className="flex size-[1.125rem] items-center justify-center rounded-[0.1875rem] bg-brand text-white">
        <Icon icon={Tick02Icon} size={14} strokeWidth={2.5} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}
