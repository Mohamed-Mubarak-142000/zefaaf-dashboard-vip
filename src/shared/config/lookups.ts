import type { SelectOption } from '@/shared/ui/form'
import type { StatusTone } from '@/shared/ui/badge'

/**
 * Static reference data. When the backend exposes lookup endpoints, replace these with
 * queries — consumers only depend on the `SelectOption[]` shape.
 */

export const genderOptions = [
  { value: 'female', label: 'انثى' },
  { value: 'male', label: 'ذكر' },
] as const satisfies readonly SelectOption[]

export type Gender = (typeof genderOptions)[number]['value']

export const countryOptions: readonly SelectOption[] = [
  { value: 'EG', label: 'مصر' },
  { value: 'SA', label: 'السعودية' },
  { value: 'DZ', label: 'الجزائر' },
  { value: 'MA', label: 'المغرب' },
  { value: 'NL', label: 'هولاندا' },
  { value: 'AE', label: 'الإمارات' },
  { value: 'JO', label: 'الأردن' },
  { value: 'DJ', label: 'جيبوتي' },
]

export const dialCodeOptions: readonly SelectOption[] = [
  { value: '+20', label: '+20' },
  { value: '+966', label: '+966' },
  { value: '+213', label: '+213' },
  { value: '+212', label: '+212' },
  { value: '+31', label: '+31' },
  { value: '+971', label: '+971' },
  { value: '+962', label: '+962' },
  { value: '+253', label: '+253' },
]

export const governorateOptions: readonly SelectOption[] = [
  { value: 'cairo', label: 'القاهرة' },
  { value: 'giza', label: 'الجيزة' },
  { value: 'alex', label: 'الإسكندرية' },
  { value: 'riyadh', label: 'الرياض' },
  { value: 'jeddah', label: 'جدة' },
]

export const labelOf = (options: readonly SelectOption[], value: string | null | undefined) =>
  options.find((option) => option.value === value)?.label ?? '-'

/* ------------------------------------------------------------------------------------------------
 * Review status — shared by introductions, matches and edit requests.
 * ----------------------------------------------------------------------------------------------*/

export type ReviewStatus = 'accepted' | 'pending' | 'rejected'

export const reviewStatusMeta: Record<ReviewStatus, { label: string; tone: StatusTone }> = {
  accepted: { label: 'مقبول', tone: 'success' },
  pending: { label: 'معلق', tone: 'warning' },
  rejected: { label: 'مرفوض', tone: 'danger' },
}

/* ------------------------------------------------------------------------------------------------
 * Request / user source type.
 * ----------------------------------------------------------------------------------------------*/

export type RequestSource = 'smart' | 'web' | 'app'

export const requestSourceOptions = [
  { value: 'smart', label: 'الزواج الذكي' },
  { value: 'web', label: 'طلب زواج (ويب)' },
  { value: 'app', label: 'مستخدم التطبيق' },
] as const satisfies readonly SelectOption<RequestSource>[]

/** Date-range presets used by list filters ("اليوم"). */
export type DateRange = 'today' | 'week' | 'month' | 'all'

export const dateRangeOptions = [
  { value: 'all', label: 'الكل' },
  { value: 'today', label: 'اليوم' },
  { value: 'week', label: 'آخر 7 أيام' },
  { value: 'month', label: 'آخر 30 يوم' },
] as const satisfies readonly SelectOption<DateRange>[]
