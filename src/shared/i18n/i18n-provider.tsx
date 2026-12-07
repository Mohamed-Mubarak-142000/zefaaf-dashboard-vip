import { Direction as RadixDirection } from 'radix-ui'
import {
  createContext,
  use,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  useTransition,
  type ReactNode,
} from 'react'
import { IntlErrorCode, IntlProvider, type IntlError } from 'use-intl'

import { getDirection, persistLocale, readInitialLocale, type Direction, type Locale } from './config'
import { loadMessages, setActiveLocale } from './messages'

interface LocaleContextValue {
  locale: Locale
  direction: Direction
  /** Switches language; the current screen stays visible while the new messages load. */
  setLocale: (locale: Locale) => void
  isSwitching: boolean
}

const LocaleContext = createContext<LocaleContextValue | null>(null)

export function useLocaleSwitch() {
  const value = useContext(LocaleContext)
  if (!value) throw new Error('useLocaleSwitch must be used inside <I18nProvider>')
  return value
}

const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

function onError(error: IntlError) {
  // Missing keys fall back to English/Arabic at load time; anything left is a real bug.
  if (import.meta.env.DEV || error.code !== IntlErrorCode.MISSING_MESSAGE) console.error(error)
}

export function I18nProvider({ children, initialLocale }: { children: ReactNode; initialLocale?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(() => initialLocale ?? readInitialLocale())
  const [isSwitching, startTransition] = useTransition()
  const messages = use(loadMessages(locale))
  const direction = getDirection(locale)

  useLayoutEffect(() => {
    setActiveLocale(locale)
    const html = document.documentElement
    html.lang = locale
    html.dir = direction
    document.title = messages.common.appTitle
  }, [locale, direction, messages])

  const setLocale = useCallback((next: Locale) => {
    persistLocale(next)
    startTransition(() => setLocaleState(next))
  }, [])

  const context = useMemo(
    () => ({ locale, direction, setLocale, isSwitching }),
    [locale, direction, setLocale, isSwitching],
  )

  return (
    <LocaleContext value={context}>
      <IntlProvider locale={locale} messages={messages} timeZone={timeZone} onError={onError}>
        <RadixDirection.Provider dir={direction}>{children}</RadixDirection.Provider>
      </IntlProvider>
    </LocaleContext>
  )
}
