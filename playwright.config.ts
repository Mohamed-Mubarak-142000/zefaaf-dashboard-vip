import { defineConfig, devices } from '@playwright/test'

const PORT = 5181

/**
 * End-to-end checks against the real app (mock API on). Figma frames are 1440 wide, so screens
 * are captured at that size for side-by-side comparison with the design.
 */
export default defineConfig({
  testDir: './e2e',
  outputDir: './e2e/.results',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    viewport: { width: 1440, height: 1024 },
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 1024 } } },
  ],
  // A production build (mocks enabled) — closer to what ships, and immune to hot reloads while tests run.
  webServer: {
    command: `pnpm exec vite build --outDir dist-e2e --emptyOutDir && pnpm exec vite preview --outDir dist-e2e --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    env: { VITE_ENABLE_MOCKS: 'true' },
    timeout: 120_000,
  },
})
