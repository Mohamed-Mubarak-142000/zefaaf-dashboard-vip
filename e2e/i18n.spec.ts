import { expect, test } from '@playwright/test'

const ARABIC = /[؀-ۿ]/

test('switching language updates text, direction and persists across reloads', async ({ page }) => {
  await page.goto('/support/clients?lang=ar')
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')

  await page.getByRole('button', { name: 'تغيير اللغة' }).click()
  await page.getByRole('menuitemradio', { name: 'English' }).click()

  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('html')).toHaveAttribute('dir', 'ltr')
  await expect(page.getByRole('navigation', { name: 'Menu' })).toBeVisible()

  await page.goto('/support/clients')
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
})

for (const locale of ['en', 'fr', 'tr', 'fa', 'zh'] as const) {
  test(`${locale}: sidebar and page chrome are translated`, async ({ page }) => {
    await page.goto(`/support?lang=${locale}`)
    const nav = page.locator('aside nav')
    await expect(nav).toBeVisible()
    const text = await nav.innerText()
    if (locale !== 'fa') expect(text).not.toMatch(ARABIC)
    await expect(page.locator('html')).toHaveAttribute('dir', locale === 'fa' ? 'rtl' : 'ltr')
  })
}

test('skeletons are shown while data loads, then replaced by data', async ({ page }) => {
  // The mock API answers after ~350ms in dev, so the loading state is observable.
  await page.goto('/support/clients?lang=ar')
  await expect(page.locator('table[aria-busy="true"]')).toBeVisible()
  await expect(page.locator('table[aria-busy="true"]')).toHaveCount(0, { timeout: 15_000 })
  await expect(page.locator('tbody tr')).toHaveCount(10)
})
