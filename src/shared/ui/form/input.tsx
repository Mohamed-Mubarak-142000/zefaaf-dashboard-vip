import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

import { controlVariants, type ControlSize } from './control-styles'
import { useFieldControl } from './field'

type InputProps = Omit<ComponentProps<'input'>, 'size'> & {
  size?: ControlSize
  /** Icon or adornment rendered at the start (right in RTL). */
  startAdornment?: ReactNode
  endAdornment?: ReactNode
}

export function Input({ size, startAdornment, endAdornment, className, id, ...props }: InputProps) {
  const field = useFieldControl()
  const resolvedSize = size ?? field?.size ?? 'md'

  return (
    <div className={cn(controlVariants({ size: resolvedSize }), className)}>
      {startAdornment}
      <input
        id={id ?? field?.id}
        aria-invalid={field?.invalid || undefined}
        aria-describedby={field?.describedBy}
        className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-placeholder"
        {...props}
      />
      {endAdornment}
    </div>
  )
}
