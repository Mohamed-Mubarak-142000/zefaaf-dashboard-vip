import { ArrowDown01Icon, ArrowUp01Icon } from '@hugeicons/core-free-icons'
import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'

import { Icon } from '../icon'
import { controlVariants } from './control-styles'
import { useFieldControl } from './field'

interface NumberInputProps {
  value: number | null
  onChange: (value: number | null) => void
  min?: number
  max?: number
  step?: number
  placeholder?: string
  className?: string
}

const clamp = (value: number, min?: number, max?: number) =>
  Math.min(max ?? Number.POSITIVE_INFINITY, Math.max(min ?? Number.NEGATIVE_INFINITY, value))

/** Numeric field with a compact up/down stepper (Figma "Arrow Buttons"). Empty means "not set". */
export function NumberInput({
  value,
  onChange,
  min,
  max,
  step = 1,
  placeholder = '-',
  className,
}: NumberInputProps) {
  const t = useTranslations('common.actions')
  const field = useFieldControl()
  const bump = (delta: number) => onChange(clamp((value ?? min ?? 0) + delta, min, max))

  return (
    <div
      className={cn(controlVariants({ size: field?.size ?? 'md' }), 'justify-between py-0 pe-2', className)}
    >
      <input
        id={field?.id}
        type="text"
        inputMode="numeric"
        aria-invalid={field?.invalid || undefined}
        aria-describedby={field?.describedBy}
        placeholder={placeholder}
        value={value ?? ''}
        onChange={(event) => {
          const raw = event.target.value.replace(/[^\d]/g, '')
          onChange(raw === '' ? null : Number(raw))
        }}
        onBlur={() => value !== null && onChange(clamp(value, min, max))}
        className="min-w-0 flex-1 bg-transparent py-3 outline-none placeholder:text-ink"
      />
      <div className="flex flex-col">
        <button
          type="button"
          tabIndex={-1}
          aria-label={t('increase')}
          onClick={() => bump(step)}
          className="cursor-pointer text-ink-muted hover:text-ink"
        >
          <Icon icon={ArrowUp01Icon} size={12} strokeWidth={2} />
        </button>
        <button
          type="button"
          tabIndex={-1}
          aria-label={t('decrease')}
          onClick={() => bump(-step)}
          className="cursor-pointer text-ink-muted hover:text-ink"
        >
          <Icon icon={ArrowDown01Icon} size={12} strokeWidth={2} />
        </button>
      </div>
    </div>
  )
}
