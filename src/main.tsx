import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'

import { AppProviders } from '@/app/providers'
import { router } from '@/app/router/router'
import { env } from '@/shared/config/env'
import { readInitialLocale } from '@/shared/i18n/config'
import { loadMessages } from '@/shared/i18n/messages'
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

// Messages for the first screen load alongside the mock API, so the app never renders untranslated.
const initialLocale = readInitialLocale()
await Promise.all([enableMocks(), loadMessages(initialLocale)])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AppProviders initialLocale={initialLocale}>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>,
)
