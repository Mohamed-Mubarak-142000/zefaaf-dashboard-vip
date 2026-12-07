import type { Locale } from './config'
import type { Messages } from './messages'

/** Strictly typed `useTranslations` keys and `useLocale()` across the app. */
declare module 'use-intl' {
  interface AppConfig {
    Locale: Locale
    Messages: Messages
  }
}
