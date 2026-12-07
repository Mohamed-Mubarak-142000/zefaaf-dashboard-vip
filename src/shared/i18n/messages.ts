import { createTranslator } from 'use-intl'

import type clientDetails from '@/locales/ar/clientDetails.json'
import type clients from '@/locales/ar/clients.json'
import type common from '@/locales/ar/common.json'
import type dashboard from '@/locales/ar/dashboard.json'
import type editRequests from '@/locales/ar/editRequests.json'
import type introductions from '@/locales/ar/introductions.json'
import type lookups from '@/locales/ar/lookups.json'
import type member from '@/locales/ar/member.json'
import type nav from '@/locales/ar/nav.json'
import type nominations from '@/locales/ar/nominations.json'
import type preferences from '@/locales/ar/preferences.json'
import type validation from '@/locales/ar/validation.json'

import { defaultLocale, fallbackLocale, type Locale } from './config'

/**
 * Messages live in `src/locales/<locale>/<namespace>.json` — one file per feature, so features
 * (and translators) never edit the same file. Arabic is the source of truth and types every key.
 */
export interface Messages {
  common: typeof common
  nav: typeof nav
  validation: typeof validation
  lookups: typeof lookups
  dashboard: typeof dashboard
  clients: typeof clients
  clientDetails: typeof clientDetails
  preferences: typeof preferences
  nominations: typeof nominations
  introductions: typeof introductions
  editRequests: typeof editRequests
  member: typeof member
}

type MessageTree = { [key: string]: string | MessageTree }

const files = import.meta.glob<MessageTree>('/src/locales/*/*.json', { import: 'default' })

async function loadLocaleFiles(locale: Locale): Promise<MessageTree> {
  const prefix = `/src/locales/${locale}/`
  const entries = await Promise.all(
    Object.entries(files)
      .filter(([path]) => path.startsWith(prefix))
      .map(async ([path, load]) => [path.slice(prefix.length, -'.json'.length), await load()] as const),
  )
  return Object.fromEntries(entries)
}

function deepMerge(base: MessageTree, override: MessageTree): MessageTree {
  const out: MessageTree = { ...base }
  for (const [key, value] of Object.entries(override)) {
    const current = out[key]
    out[key] = typeof value === 'object' && typeof current === 'object' ? deepMerge(current, value) : value
  }
  return out
}

/** A promise React's `use()` can read synchronously once settled (no extra suspend on re-render). */
type TrackedPromise<T> = Promise<T> & { status?: 'fulfilled'; value?: T }

const cache = new Map<Locale, TrackedPromise<Messages>>()
const loaded = new Map<Locale, Messages>()

/** Loads a locale lazily; untranslated keys fall back to English, then Arabic. */
export function loadMessages(locale: Locale): Promise<Messages> {
  let promise = cache.get(locale)
  if (!promise) {
    // Merge order: Arabic (complete source) ← English ← active locale; the active locale always wins.
    const chain = [...new Set<Locale>([locale, fallbackLocale, defaultLocale])].reverse()
    const tracked: TrackedPromise<Messages> = Promise.all(chain.map(loadLocaleFiles)).then((trees) => {
      const messages = trees.reduce(deepMerge) as unknown as Messages
      loaded.set(locale, messages)
      tracked.status = 'fulfilled'
      tracked.value = messages
      return messages
    })
    promise = tracked
    cache.set(locale, promise)
  }
  return promise
}

/* ------------------------------------------------------------------------------------------------
 * Active locale for code that runs outside React (HTTP layer, query cache toasts).
 * ----------------------------------------------------------------------------------------------*/

let activeLocale: Locale = defaultLocale

export const getActiveLocale = () => activeLocale
export const setActiveLocale = (locale: Locale) => {
  activeLocale = locale
}

/** Translator for non-React code. Messages are always loaded before the app renders. */
export function getTranslator() {
  const messages = loaded.get(activeLocale) ?? loaded.get(defaultLocale)
  return createTranslator({ locale: activeLocale, messages: messages as Messages })
}
