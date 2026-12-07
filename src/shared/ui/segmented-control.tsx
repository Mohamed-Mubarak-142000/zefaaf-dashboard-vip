import { cva, type VariantProps } from 'class-variance-authority'
import { ToggleGroup } from 'radix-ui'

import { cn } from '@/shared/lib/cn'

const itemVariants = cva(
  'cursor-pointer rounded-full px-3 py-1.5 text-body leading-normal whitespace-nowrap text-ink transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
  {
    variants: {
      tone: {
        /** Solid purple active pill (edit-request status tabs). */
        accent: 'data-[state=on]:bg-accent data-[state=on]:text-white',
        /** Pink active pill (match-result filters). */
        brand: 'data-[state=on]:bg-brand-pill data-[state=on]:text-brand-pill-ink',
      },
    },
    defaultVariants: { tone: 'accent' },
  },
)

export interface SegmentOption<T extends string> {
  value: T
  label: string
  count?: number
}

type SegmentedControlProps<T extends string> = VariantProps<typeof itemVariants> & {
  options: readonly SegmentOption<T>[]
  value: T
  onValueChange: (value: T) => void
  bordered?: boolean
  className?: string
  'aria-label': string
}

/** Single-select pill group (filters and status tabs). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onValueChange,
  tone,
  bordered,
  className,
  'aria-label': ariaLabel,
}: SegmentedControlProps<T>) {
  return (
    <ToggleGroup.Root
      type="single"
      value={value}
      aria-label={ariaLabel}
      // Radix emits '' when the active item is clicked again — keep the current value.
      onValueChange={(next) => next && onValueChange(next as T)}
      className={cn(
        'inline-flex w-fit max-w-full [scrollbar-width:none] items-center gap-2 overflow-x-auto rounded-full bg-surface p-2',
        bordered && 'border border-line',
        className,
      )}
    >
      {options.map((option) => (
        <ToggleGroup.Item key={option.value} value={option.value} className={itemVariants({ tone })}>
          {option.label}
          {option.count !== undefined ? ` (${option.count})` : null}
        </ToggleGroup.Item>
      ))}
    </ToggleGroup.Root>
  )
}
