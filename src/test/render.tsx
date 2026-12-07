import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { Suspense, type ReactNode } from 'react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'

import { I18nProvider, type Locale } from '@/shared/i18n'

/** Renders routes inside fresh providers (no shared query cache between tests). */
export function renderRoute(
  routes: RouteObject[],
  initialPath: string,
  { locale = 'ar' }: { locale?: Locale } = {},
) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] })
  const Providers = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <Suspense fallback={null}>
        <I18nProvider initialLocale={locale}>{children}</I18nProvider>
      </Suspense>
    </QueryClientProvider>
  )
  return { router, ...render(<RouterProvider router={router} />, { wrapper: Providers }) }
}
