import { Progress as ProgressPrimitive } from 'radix-ui'

import { cn } from '@/shared/lib/cn'

export function Progress({ value, className }: { value: number | null; className?: string }) {
  return (
    <ProgressPrimitive.Root
      value={value}
      className={cn('relative h-4 w-full overflow-hidden rounded-full bg-chip', className)}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full bg-brand transition-[width] duration-500"
        style={{ width: `${value ?? 0}%` }}
      />
    </ProgressPrimitive.Root>
  )
}
