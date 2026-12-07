import { useMemo } from 'react'
import { useTranslations } from 'use-intl'

import { useLookups } from '@/shared/config/lookups'
import type { Messages } from '@/shared/i18n'
import type { SelectOption } from '@/shared/ui/form'

/**
 * Declarative description of the "details & preferences" forms. The UI renders whatever is listed
 * here, so adding a field is a one-line change. Labels and option lists are translation keys
 * (`locales/<lang>/preferences.json`), resolved at render time by `usePreferenceOptions`.
 * Option lists are placeholders until the backend lookup endpoints exist.
 */
type PreferenceMessages = Messages['preferences']
type OptionMessages = PreferenceMessages['options']

export type PreferenceFieldLabel = keyof PreferenceMessages['fields']
export type PreferenceUnit = keyof PreferenceMessages['units']
/** A translated option group, or `country` for the browser-translated country list. */
export type PreferenceOptionSource = keyof OptionMessages | 'country'

export type PreferenceField =
  | {
      name: string
      labelKey: PreferenceFieldLabel
      kind: 'number'
      min?: number
      max?: number
      unit?: PreferenceUnit
    }
  | { name: string; labelKey: PreferenceFieldLabel; kind: 'select'; options: PreferenceOptionSource }

/** Option keys per group, in display order. Values are the 1-based position (`'1'`, `'2'`, …). */
const optionGroups: { [G in keyof OptionMessages]: readonly (keyof OptionMessages[G] & string)[] } = {
  maritalStatus: ['single', 'divorced', 'widowed'],
  education: ['highSchool', 'diploma', 'bachelor', 'master', 'doctorate'],
  jobLevel: ['student', 'employee', 'manager', 'businessOwner', 'unemployed'],
  health: ['healthy', 'chronicIllness', 'disability'],
  religiosity: ['veryCommitted', 'committed', 'moderate'],
  frequency: ['yes', 'no', 'sometimes'],
  skinColor: ['fair', 'wheatish', 'tan', 'dark'],
  marriageReadiness: ['immediately', 'withinSixMonths', 'withinYear', 'undecided'],
  relocation: ['willing', 'notWilling', 'depends'],
  traits: ['calm', 'social', 'ambitious', 'cheerful'],
  interests: ['reading', 'travel', 'sports', 'arts'],
  housing: ['owned', 'rented', 'withFamily'],
  income: ['under1000', 'from1000To3000', 'from3000To6000', 'over6000'],
  dowry: ['symbolic', 'moderate', 'negotiable'],
  gold: ['notRequired', 'symbolicSet', 'negotiable'],
  jobStability: ['stable', 'unstable', 'freelance'],
  marriageType: ['traditional', 'withResidence', 'remote'],
  familyPlans: ['wantsChildren', 'noChildren', 'later'],
}

type OptionMessageKey = {
  [G in keyof OptionMessages]: `options.${G}.${keyof OptionMessages[G] & string}`
}[keyof OptionMessages]

/** Resolves an option source to translated select options for the active language. */
export function usePreferenceOptions() {
  const t = useTranslations('preferences')
  const { countryOptions } = useLookups()

  return useMemo(() => {
    const groups = Object.fromEntries(
      Object.entries(optionGroups).map(([group, keys]) => [
        group,
        keys.map((key, index) => ({
          value: String(index + 1),
          label: t(`options.${group}.${key}` as OptionMessageKey),
        })),
      ]),
    ) as Record<keyof OptionMessages, SelectOption[]>

    return (source: PreferenceOptionSource): readonly SelectOption[] =>
      source === 'country' ? countryOptions : groups[source]
  }, [t, countryOptions])
}

/** Describes the VIP account holder. */
export const accountFields: readonly PreferenceField[] = [
  { name: 'age', labelKey: 'age', kind: 'number', min: 18, max: 80 },
  { name: 'maritalStatus', labelKey: 'maritalStatus', kind: 'select', options: 'maritalStatus' },
  { name: 'education', labelKey: 'education', kind: 'select', options: 'education' },
  { name: 'jobLevel', labelKey: 'jobLevel', kind: 'select', options: 'jobLevel' },
  { name: 'height', labelKey: 'height', kind: 'number', min: 120, max: 220, unit: 'cm' },
  { name: 'weight', labelKey: 'weight', kind: 'number', min: 35, max: 200, unit: 'kg' },
  { name: 'health', labelKey: 'health', kind: 'select', options: 'health' },
  { name: 'religiosity', labelKey: 'religiosity', kind: 'select', options: 'religiosity' },
  { name: 'smoking', labelKey: 'smoking', kind: 'select', options: 'frequency' },
  { name: 'alcohol', labelKey: 'alcohol', kind: 'select', options: 'frequency' },
  { name: 'skinColor', labelKey: 'skinColor', kind: 'select', options: 'skinColor' },
  { name: 'marriageReadiness', labelKey: 'marriageReadiness', kind: 'select', options: 'marriageReadiness' },
  { name: 'relocation', labelKey: 'relocation', kind: 'select', options: 'relocation' },
  { name: 'traits', labelKey: 'traits', kind: 'select', options: 'traits' },
  { name: 'interests', labelKey: 'interests', kind: 'select', options: 'interests' },
  { name: 'housing', labelKey: 'housing', kind: 'select', options: 'housing' },
  { name: 'income', labelKey: 'income', kind: 'select', options: 'income' },
  { name: 'dowry', labelKey: 'dowry', kind: 'select', options: 'dowry' },
  { name: 'gold', labelKey: 'gold', kind: 'select', options: 'gold' },
  { name: 'jobStability', labelKey: 'jobStability', kind: 'select', options: 'jobStability' },
]

/** What the account holder is looking for — empty fields skip that filter. */
export const partnerFields: readonly PreferenceField[] = [
  { name: 'maxAge', labelKey: 'maxAge', kind: 'number', min: 18, max: 80 },
  { name: 'minAge', labelKey: 'minAge', kind: 'number', min: 18, max: 80 },
  { name: 'countries', labelKey: 'countries', kind: 'select', options: 'country' },
  { name: 'nationalities', labelKey: 'nationalities', kind: 'select', options: 'country' },
  { name: 'excludedNationalities', labelKey: 'excludedNationalities', kind: 'select', options: 'country' },
  { name: 'religiosity', labelKey: 'religiosity', kind: 'select', options: 'religiosity' },
  { name: 'maritalStatus', labelKey: 'maritalStatus', kind: 'select', options: 'maritalStatus' },
  { name: 'education', labelKey: 'education', kind: 'select', options: 'education' },
  { name: 'jobLevel', labelKey: 'jobLevel', kind: 'select', options: 'jobLevel' },
  { name: 'marriageType', labelKey: 'marriageType', kind: 'select', options: 'marriageType' },
  { name: 'familyPlans', labelKey: 'familyPlans', kind: 'select', options: 'familyPlans' },
  { name: 'smoking', labelKey: 'smoking', kind: 'select', options: 'frequency' },
  { name: 'alcohol', labelKey: 'alcoholConsumption', kind: 'select', options: 'frequency' },
  { name: 'interests', labelKey: 'interests', kind: 'select', options: 'interests' },
  { name: 'traits', labelKey: 'traits', kind: 'select', options: 'traits' },
  { name: 'skinColor', labelKey: 'skinColor', kind: 'select', options: 'skinColor' },
  { name: 'marriageReadiness', labelKey: 'marriageReadiness', kind: 'select', options: 'marriageReadiness' },
  { name: 'relocation', labelKey: 'relocationPlans', kind: 'select', options: 'relocation' },
  { name: 'minHeight', labelKey: 'minHeight', kind: 'number', min: 120, max: 220, unit: 'cm' },
  { name: 'maxHeight', labelKey: 'maxHeight', kind: 'number', min: 120, max: 220, unit: 'cm' },
]

export type PreferenceValues = Record<string, string | number | null>

export interface ClientPreferences {
  account: PreferenceValues
  partner: PreferenceValues
}
