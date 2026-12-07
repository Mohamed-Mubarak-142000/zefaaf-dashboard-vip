import { Calendar03Icon } from '@hugeicons/core-free-icons'
import { format } from 'date-fns'
import { Popover } from 'radix-ui'
import { useState } from 'react'
import { DayPicker } from 'react-day-picker'
import { ar } from 'react-day-picker/locale'
import 'react-day-picker/style.css'

import { cn } from '@/shared/lib/cn'

import { Icon } from '../icon'
import { controlVariants, type ControlSize } from './control-styles'
import { useFieldControl } from './field'

interface DatePickerProps {
  /** ISO date string (yyyy-MM-dd) or empty. */
  value?: string
  onChange?: (value: string) => void
  placeholder?: string
  size?: ControlSize
  disabled?: boolean
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'اختر التاريخ',
  size,
  disabled,
}: DatePickerProps) {
  const field = useFieldControl()
  const resolvedSize = size ?? field?.size ?? 'md'
  const [open, setOpen] = useState(false)
  const selected = value ? new Date(value) : undefined

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        id={field?.id}
        disabled={disabled}
        aria-invalid={field?.invalid || undefined}
        aria-describedby={field?.describedBy}
        className={cn(controlVariants({ size: resolvedSize }), 'cursor-pointer justify-between')}
      >
        <span className={cn(!selected && 'text-ink-placeholder')}>
          {selected ? format(selected, 'yyyy-MM-dd') : placeholder}
        </span>
        <Icon icon={Calendar03Icon} size={resolvedSize === 'sm' ? 24 : 16} className="text-ink" />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          sideOffset={6}
          align="start"
          className="z-50 rounded-2xl border border-line bg-surface p-3 shadow-lg [--rdp-accent-background-color:var(--color-brand-soft)] [--rdp-accent-color:var(--color-brand)]"
        >
          <DayPicker
            mode="single"
            dir="rtl"
            locale={ar}
            selected={selected}
            defaultMonth={selected}
            onSelect={(date) => {
              if (!date) return
              onChange?.(format(date, 'yyyy-MM-dd'))
              setOpen(false)
            }}
          />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
