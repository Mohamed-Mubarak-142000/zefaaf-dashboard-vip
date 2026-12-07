import { expect, test, type Page } from '@playwright/test'

/**
 * Responsive checks: every screen at phone, tablet and laptop widths, in RTL (ar) and LTR (en).
 * A page must never scroll sideways (wide tables scroll inside their own card).
 * Screenshots: e2e/__screens__/<device>-<locale>/<name>.png
 */

const devices = [
  { name: 'phone', width: 375, height: 812 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'laptop', width: 1280, height: 800 },
] as const

const routes = [
  { name: 'support-home', path: '/support' },
  { name: 'clients', path: '/support/clients' },
  { name: 'client-profile', path: '/support/clients/c1/profile' },
  { name: 'client-preferences', path: '/support/clients/c1/preferences' },
  { name: 'client-search', path: '/support/clients/c1/search' },
  { name: 'client-matches', path: '/support/clients/c1/matches' },
  { name: 'client-sent', path: '/support/clients/c1/sent' },
  { name: 'nominations', path: '/support/nominations' },
  { name: 'introductions', path: '/support/introductions' },
  { name: 'edit-requests', path: '/support/edit-requests' },
  { name: 'member-home', path: '/member' },
  { name: 'member-subscription', path: '/member/subscription' },
]

async function settle(page: Page) {
  await page.waitForLoadState('networkidle')
  await expect(page.locator('[aria-busy="true"]')).toHaveCount(0, { timeout: 15_000 })
}

for (const device of devices) {
  for (const locale of ['ar', 'en'] as const) {
    test.describe(`${device.name} ${locale}`, () => {
      test.use({ viewport: { width: device.width, height: device.height } })

      for (const route of routes) {
        test(route.name, async ({ page }) => {
          await page.goto(`${route.path}?lang=${locale}`)
          await settle(page)

          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
          )
          expect(overflow, 'page scrolls horizontally').toBeLessThanOrEqual(1)

          await page.screenshot({
            path: `e2e/__screens__/${device.name}-${locale}/${route.name}.png`,
            fullPage: true,
          })
        })
      }
    })
  }
}

test.describe('phone navigation', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('menu opens as a drawer and closes after navigating', async ({ page }) => {
    await page.goto('/support?lang=en')
    await expect(page.locator('aside').first()).toBeHidden()

    await page.getByRole('button', { name: 'Menu' }).click()
    const drawer = page.getByRole('dialog', { name: 'Menu' })
    await expect(drawer).toBeVisible()

    await drawer.getByRole('link', { name: 'VIP clients' }).click()
    await expect(page).toHaveURL(/\/support\/clients/)
    await expect(drawer).toBeHidden()
  })
})
