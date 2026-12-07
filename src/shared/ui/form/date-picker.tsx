import { Calendar03Icon } from '@hugeicons/core-free-icons'
import { format } from 'date-fns'
import { Popover } from 'radix-ui'
import { useMemo, useState } from 'react'
import { DayPicker, type Formatters } from 'react-day-picker'
import 'react-day-picker/style.css'
import { useLocale, useTranslations } from 'use-intl'

import { getDirection, type Locale } from '@/shared/i18n/config'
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

/**
 * Month and weekday names come from `Intl`, so the calendar speaks every supported language
 * without shipping a date-fns locale per language.
 */
function useCalendarLocale(locale: Locale) {
  return useMemo(() => {
    const tag = `${locale}-u-nu-latn`
    const caption = new Intl.DateTimeFormat(tag, { month: 'long', year: 'numeric' })
    const weekday = new Intl.DateTimeFormat(tag, { weekday: 'short' })
    const dayNumber = new Intl.DateTimeFormat(tag, { day: 'numeric' })
    const formatters: Partial<Formatters> = {
      formatCaption: (month) => caption.format(month),
      formatWeekdayName: (day) => weekday.format(day),
      formatDay: (day) => dayNumber.format(day),
    }
    const weekInfo = (
      new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number } }
    ).getWeekInfo?.()
    const weekStartsOn = ((weekInfo?.firstDay ?? 1) % 7) as 0 | 1 | 2 | 3 | 4 | 5 | 6
    return { formatters, weekStartsOn }
  }, [locale])
}

export function DatePicker({ value, onChange, placeholder, size, disabled }: DatePickerProps) {
  const t = useTranslations('common.placeholders')
  const locale = useLocale()
  const calendar = useCalendarLocale(locale)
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
          {selected ? format(selected, 'yyyy-MM-dd') : (placeholder ?? t('date'))}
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
            dir={getDirection(locale)}
            lang={locale}
            formatters={calendar.formatters}
            weekStartsOn={calendar.weekStartsOn}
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
