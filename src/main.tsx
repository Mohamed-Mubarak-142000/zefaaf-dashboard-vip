import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'

import { AppProviders } from '@/app/providers'
import { router } from '@/app/router/router'
import { env } from '@/shared/config/env'
import { useSessionStore } from '@/shared/session/session-store'

import '@/app/styles/globals.css'

async function enableMocks() {
  if (!env.VITE_ENABLE_MOCKS) return
  const { worker } = await import('@/mocks/browser')
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true })

  // No login screen is designed yet — seed a demo support agent so the shell has a user.
  if (!useSessionStore.getState().user) {
    useSessionStore.getState().signIn('mock-token', {
      id: 'u1',
      name: 'Rana Mabrouk',
      email: 'ranaelcc1998@gmail.com',
      role: 'support',
    })
  }
}

await enableMocks()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
)
