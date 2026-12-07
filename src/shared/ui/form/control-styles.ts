import { cva, type VariantProps } from 'class-variance-authority'

/**
 * Shared look for every text-like control (input, select trigger, date trigger).
 * Two densities exist in Figma:
 * - `md`: profile/preferences forms — light border, 16px value text.
 * - `sm`: dialogs and list filters — darker border, shadow-xs, 12px text, 44px tall.
 */
export const controlVariants = cva(
  'flex w-full items-center gap-2 rounded-full border bg-surface text-ink transition-colors outline-none placeholder:text-ink-placeholder focus-within:border-brand focus-visible:border-brand disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-danger data-[placeholder]:text-ink-placeholder',
  {
    variants: {
      size: {
        md: 'min-h-12 border-line p-3 text-heading',
        sm: 'h-11 border-line-input px-3.5 py-2.5 text-caption text-ink-label shadow-xs',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

export type ControlSize = NonNullable<VariantProps<typeof controlVariants>['size']>
