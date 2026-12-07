/**
 * Supported languages — kept identical to the Zefaaf website (`zefaaf-website/src/shared/i18n/config.ts`)
 * so both products offer the same set.
 */
export const locales = [
  'ar',
  'en',
  'nl',
  'fr',
  'de',
  'tr',
  'ru',
  'id',
  'zh',
  'bn',
  'bs',
  'es',
  'fa',
  'pt',
  'ja',
  'ko',
  'it',
  'ur',
  'ta',
  'am',
  'sv',
  'da',
  'sq',
  'uz',
  'az',
  'fil',
  'hi',
  'kk',
  'ms',
  'pa',
  'ps',
  'sw',
  'th',
] as const

export type Locale = (typeof locales)[number]

export const defaultLocale: Locale = 'ar'

/** Used for keys a locale has not translated yet (Arabic is the source of truth). */
export const fallbackLocale: Locale = 'en'

export const rtlLocales = new Set<Locale>(['ar', 'fa', 'ur', 'ps'])

export type Direction = 'rtl' | 'ltr'

export const getDirection = (locale: Locale): Direction => (rtlLocales.has(locale) ? 'rtl' : 'ltr')

export const isLocale = (value: unknown): value is Locale =>
  typeof value === 'string' && (locales as readonly string[]).includes(value)

/** Each language written in itself, for the language switcher. */
export const localeNames: Record<Locale, string> = {
  ar: 'العربية',
  en: 'English',
  nl: 'Nederlands',
  fr: 'Français',
  de: 'Deutsch',
  tr: 'Türkçe',
  ru: 'Русский',
  id: 'Bahasa Indonesia',
  zh: '中文',
  bn: 'বাংলা',
  bs: 'Bosanski',
  es: 'Español',
  fa: 'فارسی',
  pt: 'Português',
  ja: '日本語',
  ko: '한국어',
  it: 'Italiano',
  ur: 'اردو',
  ta: 'தமிழ்',
  am: 'አማርኛ',
  sv: 'Svenska',
  da: 'Dansk',
  sq: 'Shqip',
  uz: 'Oʻzbekcha',
  az: 'Azərbaycanca',
  fil: 'Filipino',
  hi: 'हिन्दी',
  kk: 'Қазақша',
  ms: 'Bahasa Melayu',
  pa: 'ਪੰਜਾਬੀ',
  ps: 'پښتو',
  sw: 'Kiswahili',
  th: 'ไทย',
}

const STORAGE_KEY = 'zefaaf-dashboard-vip-locale'

/** `?lang=xx` wins (shareable links), then the saved choice, then Arabic. */
export function readInitialLocale(): Locale {
  const fromUrl = new URLSearchParams(window.location.search).get('lang')
  if (isLocale(fromUrl)) return fromUrl
  const stored = window.localStorage.getItem(STORAGE_KEY)
  return isLocale(stored) ? stored : defaultLocale
}

export const persistLocale = (locale: Locale) => window.localStorage.setItem(STORAGE_KEY, locale)
