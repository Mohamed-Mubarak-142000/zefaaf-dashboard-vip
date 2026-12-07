import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { setupServer } from 'msw/node'
import { afterAll, afterEach, beforeAll } from 'vitest'

import { handlers } from '@/mocks/handlers'
import { loadMessages } from '@/shared/i18n/messages'

/** Same handlers as the browser mock API, so tests exercise the real request layer. */
export const server = setupServer(...handlers)

beforeAll(async () => {
  server.listen({ onUnhandledFrame: 'error' })
  // Tests render in Arabic (the source language); preload so nothing suspends on first render.
  await Promise.all([loadMessages('ar'), loadMessages('en')])
})
afterEach(() => {
  server.resetHandlers()
  cleanup()
})
afterAll(() => server.close())

// jsdom gaps used by Radix and our components.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
globalThis.ResizeObserver ??= ResizeObserverStub as unknown as typeof ResizeObserver
Element.prototype.scrollIntoView ??= () => {}
Element.prototype.hasPointerCapture ??= () => false
