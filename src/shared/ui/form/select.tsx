import { ArrowDown01Icon, Tick02Icon } from '@hugeicons/core-free-icons'
import { Select as SelectPrimitive } from 'radix-ui'
import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'

import { Icon } from '../icon'
import { controlVariants, type ControlSize } from './control-styles'
import { useFieldControl } from './field'

export interface SelectOption<T extends string = string> {
  value: T
  label: string
}

interface SelectProps<T extends string> {
  options: readonly SelectOption<T>[]
  value?: T | ''
  onValueChange?: (value: T) => void
  placeholder?: string
  size?: ControlSize
  disabled?: boolean
  className?: string
  name?: string
  'aria-label'?: string
}

export function Select<T extends string>({
  options,
  value,
  onValueChange,
  placeholder,
  size,
  disabled,
  className,
  name,
  'aria-label': ariaLabel,
}: SelectProps<T>) {
  const t = useTranslations('common.placeholders')
  const field = useFieldControl()
  const resolvedSize = size ?? field?.size ?? 'md'

  return (
    <SelectPrimitive.Root
      value={value || undefined}
      onValueChange={(next) => onValueChange?.(next as T)}
      disabled={disabled}
      name={name}
    >
      <SelectPrimitive.Trigger
        id={field?.id}
        aria-label={ariaLabel}
        aria-invalid={field?.invalid || undefined}
        aria-describedby={field?.describedBy}
        className={cn(
          controlVariants({ size: resolvedSize }),
          'cursor-pointer justify-between text-start',
          className,
        )}
      >
        <span className="truncate">
          <SelectPrimitive.Value placeholder={placeholder ?? t('select')} />
        </span>
        <SelectPrimitive.Icon asChild>
          <Icon icon={ArrowDown01Icon} size={resolvedSize === 'sm' ? 24 : 16} className="text-[#161616]" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-72 min-w-(--radix-select-trigger-width) overflow-hidden rounded-2xl border border-line bg-surface p-1 shadow-lg"
        >
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3 py-2 text-body text-ink outline-none select-none data-highlighted:bg-brand-soft data-[state=checked]:text-brand"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator>
                  <Icon icon={Tick02Icon} size={16} />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}
