import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { renderRoute } from '@/test/render'

import { ClientsPage } from './clients-page'

const routes = [{ path: '/support/clients', element: <ClientsPage /> }]

describe('ClientsPage', () => {
  it('loads stats and the first page of clients from the API', async () => {
    renderRoute(routes, '/support/clients')

    const table = await screen.findByRole('table')
    // A full page of skeleton rows keeps the table's height and marks it busy until data arrives.
    expect(table).toHaveAttribute('aria-busy', 'true')
    expect(within(table).getAllByRole('row')).toHaveLength(11)
    await waitFor(() => expect(table).not.toHaveAttribute('aria-busy'))
    // Header row + 10 rows (DEFAULT_PAGE_SIZE) once the request resolves.
    expect(within(table).getAllByRole('row')).toHaveLength(11)
    expect(screen.getByRole('link', { name: 'اجمالى عملاء VIP' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '1' })).toHaveAttribute('aria-current', 'page')
  })

  it('keeps the page in the URL when paginating', async () => {
    const user = userEvent.setup()
    const { router } = renderRoute(routes, '/support/clients')

    await user.click(await screen.findByRole('button', { name: '2' }))

    expect(router.state.location.search).toBe('?page=2')
    expect(await screen.findByRole('button', { name: '2' })).toHaveAttribute('aria-current', 'page')
  })

  it('validates the add-client form before submitting', async () => {
    const user = userEvent.setup()
    renderRoute(routes, '/support/clients')

    await user.click(await screen.findByRole('button', { name: /إضافة عميل يدويا/ }))
    const dialog = await screen.findByRole('dialog', { name: 'إضافة عميل VIP يدوياً' })
    await user.click(within(dialog).getByRole('button', { name: 'إنشاء الحساب وإرسال بيانات الدخول' }))

    expect(await within(dialog).findByText('ادخل الاسم الكامل')).toBeInTheDocument()
    expect(within(dialog).getByText('البريد الإلكتروني غير صالح')).toBeInTheDocument()
  })
})
