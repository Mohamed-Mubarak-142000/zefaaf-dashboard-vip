import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Tooltip } from 'radix-ui'
import { Suspense, type ReactNode } from 'react'
import { Toaster } from 'sonner'

import { queryClient } from '@/shared/api/query-client'
import { I18nProvider, useLocaleSwitch, type Locale } from '@/shared/i18n'

function LocalizedToaster() {
  const { direction } = useLocaleSwitch()
  return <Toaster dir={direction} position="top-center" richColors closeButton />
}

export function AppProviders({ children, initialLocale }: { children: ReactNode; initialLocale: Locale }) {
  return (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <I18nProvider initialLocale={initialLocale}>
          <Tooltip.Provider delayDuration={200}>
            {children}
            <LocalizedToaster />
          </Tooltip.Provider>
        </I18nProvider>
      </Suspense>
      {import.meta.env.DEV ? <ReactQueryDevtools buttonPosition="bottom-left" /> : null}
    </QueryClientProvider>
  )
}
