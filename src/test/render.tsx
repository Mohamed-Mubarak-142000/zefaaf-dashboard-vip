import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { Direction } from 'radix-ui'
import type { ReactNode } from 'react'
import { createMemoryRouter, RouterProvider, type RouteObject } from 'react-router'

/** Renders routes inside fresh providers (no shared query cache between tests). */
export function renderRoute(routes: RouteObject[], initialPath: string) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] })
  const Providers = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>
      <Direction.Provider dir="rtl">{children}</Direction.Provider>
    </QueryClientProvider>
  )
  return { router, ...render(<RouterProvider router={router} />, { wrapper: Providers }) }
}
