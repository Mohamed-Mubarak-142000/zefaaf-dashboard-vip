import type { ComponentProps } from 'react'

import { cn } from '@/shared/lib/cn'

import { useFieldControl } from './field'

export function Textarea({ className, id, ...props }: ComponentProps<'textarea'>) {
  const field = useFieldControl()
  return (
    <textarea
      id={id ?? field?.id}
      aria-invalid={field?.invalid || undefined}
      aria-describedby={field?.describedBy}
      className={cn(
        'h-45 min-h-20 w-full resize-y rounded-lg border border-line-divider bg-surface px-4 py-3 text-body text-ink outline-none placeholder:text-ink-faint focus:border-brand aria-invalid:border-danger',
        className,
      )}
      {...props}
    />
  )
}
