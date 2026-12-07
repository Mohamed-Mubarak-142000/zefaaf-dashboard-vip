import { useMemo } from 'react'
import { useLocale, useTranslations } from 'use-intl'

import type { StatusTone } from '@/shared/ui/badge'
import type { SelectOption } from '@/shared/ui/form'

/**
 * Static reference data. Only values live here — labels come from `locales/<lang>/lookups.json`
 * (or `Intl.DisplayNames` for countries), so every list is translated automatically.
 * When the backend exposes lookup endpoints, replace the value lists with queries.
 */

export const genderValues = ['female', 'male'] as const
export type Gender = (typeof genderValues)[number]

/** ISO 3166-1 alpha-2 codes; names come from the browser in the active language. */
export const countryCodes = ['EG', 'SA', 'DZ', 'MA', 'NL', 'AE', 'JO', 'DJ'] as const

export const dialCodeOptions: readonly SelectOption[] = [
  '+20',
  '+966',
  '+213',
  '+212',
  '+31',
  '+971',
  '+962',
  '+253',
].map((code) => ({ value: code, label: code }))

export const governorateValues = ['cairo', 'giza', 'alex', 'riyadh', 'jeddah'] as const
export type Governorate = (typeof governorateValues)[number]

/** Review status — shared by introductions, matches and edit requests. */
export type ReviewStatus = 'accepted' | 'pending' | 'rejected'

export const reviewStatusTone: Record<ReviewStatus, StatusTone> = {
  accepted: 'success',
  pending: 'warning',
  rejected: 'danger',
}

/** Request / user source type. */
export const requestSourceValues = ['smart', 'web', 'app'] as const
export type RequestSource = (typeof requestSourceValues)[number]

/** Date-range presets used by list filters. */
export const dateRangeValues = ['all', 'today', 'week', 'month'] as const
export type DateRange = (typeof dateRangeValues)[number]

const isGovernorate = (value: string): value is Governorate =>
  (governorateValues as readonly string[]).includes(value)

/** Translated option lists and label helpers for the active language. */
export function useLookups() {
  const t = useTranslations('lookups')
  const locale = useLocale()

  return useMemo(() => {
    let regions: Intl.DisplayNames | undefined
    try {
      regions = new Intl.DisplayNames([locale, 'en'], { type: 'region' })
    } catch {
      regions = undefined
    }
    const countryName = (code: string | null | undefined) => (code ? (regions?.of(code) ?? code) : '-')
    const governorateName = (value: string | null | undefined) =>
      value && isGovernorate(value) ? t(`governorate.${value}`) : (value ?? '-')

    return {
      countryName,
      governorateName,
      genderOptions: genderValues.map((value) => ({ value, label: t(`gender.${value}`) })),
      countryOptions: countryCodes.map((value) => ({ value, label: countryName(value) })) as SelectOption[],
      governorateOptions: governorateValues.map((value) => ({ value, label: t(`governorate.${value}`) })),
      requestSourceOptions: requestSourceValues.map((value) => ({
        value,
        label: t(`requestSource.${value}`),
      })),
      dateRangeOptions: dateRangeValues.map((value) => ({ value, label: t(`dateRange.${value}`) })),
    }
  }, [t, locale])
}
