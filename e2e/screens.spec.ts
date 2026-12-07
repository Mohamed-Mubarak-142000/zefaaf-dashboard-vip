import { expect, test, type Page } from '@playwright/test'

/**
 * Captures every screen (and the dialogs designed in Figma) for visual comparison with the
 * design. Arabic is the design language; English checks the mirrored LTR layout.
 * Output: e2e/__screens__/<locale>/<name>.png
 */

interface Screen {
  name: string
  path: string
  /** Opens the dialog/state shown in the Figma frame. Arabic labels — runs in Arabic only. */
  open?: (page: Page) => Promise<void>
}

const screens: Screen[] = [
  { name: 'support-home', path: '/support' },
  { name: 'clients', path: '/support/clients' },
  {
    name: 'clients-add-dialog',
    path: '/support/clients',
    open: async (page) => {
      await page.getByRole('button', { name: /إضافة عميل يدويا/ }).click()
      await expect(page.getByRole('dialog')).toBeVisible()
    },
  },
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
  await page.evaluate(() => document.fonts.ready)
}

for (const locale of ['ar', 'en'] as const) {
  test.describe(locale, () => {
    for (const screen of screens) {
      if (screen.open && locale !== 'ar') continue

      test(screen.name, async ({ page }) => {
        const problems: string[] = []
        page.on('console', (message) => {
          if (message.type() === 'error') problems.push(message.text())
        })
        page.on('pageerror', (error) => problems.push(error.message))

        await page.goto(`${screen.path}?lang=${locale}`)
        await settle(page)
        await expect(page.locator('html')).toHaveAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr')
        if (screen.open) {
          await screen.open(page)
          await settle(page)
        }

        await page.screenshot({ path: `e2e/__screens__/${locale}/${screen.name}.png`, fullPage: true })
        expect(problems, 'console errors (missing translations, React errors…)').toEqual([])
      })
    }
  })
}
