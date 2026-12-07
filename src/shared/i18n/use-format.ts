import { format as formatPattern } from 'date-fns'
import { useMemo } from 'react'
import { useLocale } from 'use-intl'

import type { Locale } from './config'

const relativeUnits: [Intl.RelativeTimeFormatUnit, number][] = [
  ['year', 365 * 24 * 3600],
  ['month', 30 * 24 * 3600],
  ['week', 7 * 24 * 3600],
  ['day', 24 * 3600],
  ['hour', 3600],
  ['minute', 60],
  ['second', 1],
]

/**
 * Locale-aware formatters. Digits stay Latin in every language (as in Figma) because the
 * dashboard is data-heavy: IDs, phone numbers and dates must read the same for every agent.
 */
export function createFormat(locale: Locale) {
  const tag = `${locale}-u-nu-latn`
  const time = new Intl.DateTimeFormat(tag, { hour: '2-digit', minute: '2-digit' })
  const number = new Intl.NumberFormat(tag)
  const percent = new Intl.NumberFormat(tag, { style: 'percent', maximumFractionDigits: 0 })
  const relative = new Intl.RelativeTimeFormat(tag, { numeric: 'auto' })

  /** 2026-11-17 — ISO-style, identical in every language. */
  const date = (iso: string) => formatPattern(new Date(iso), 'yyyy-MM-dd')

  return {
    date,
    /** 2026-11-17 / 10:51 ص */
    dateTime: (iso: string) => `${date(iso)} / ${time.format(new Date(iso))}`,
    /** "قبل 13 دقيقة" / "13 minutes ago" */
    relative: (iso: string, now = Date.now()) => {
      const seconds = Math.round((new Date(iso).getTime() - now) / 1000)
      const [unit, size] = relativeUnits.find(([, s]) => Math.abs(seconds) >= s) ?? ['second', 1]
      return relative.format(Math.round(seconds / size), unit)
    },
    number: (value: number) => number.format(value),
    /** 0–100 → "75%" */
    percent: (value: number) => percent.format(value / 100),
  }
}

export type Formatters = ReturnType<typeof createFormat>

export function useFormat(): Formatters {
  const locale = useLocale()
  return useMemo(() => createFormat(locale), [locale])
}
