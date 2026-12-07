import { delay, HttpResponse } from 'msw'

import type { Paginated } from '@/shared/api/types'
import { env } from '@/shared/config/env'
import type { DateRange } from '@/shared/config/lookups'

export const latency = () => delay(import.meta.env.MODE === 'test' ? 0 : 350)

export function paginate<T>(items: readonly T[], url: URL): Paginated<T> {
  const page = Math.max(1, Number(url.searchParams.get('page') ?? 1))
  const pageSize = Math.max(1, Number(url.searchParams.get('pageSize') ?? 10))
  return {
    items: items.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageSize,
    total: items.length,
  }
}

const rangeMs: Record<Exclude<DateRange, 'all'>, number> = {
  today: 24 * 60 * 60_000,
  week: 7 * 24 * 60 * 60_000,
  month: 30 * 24 * 60 * 60_000,
}

export function inRange(iso: string, range: string | null) {
  if (!range || range === 'all' || !(range in rangeMs)) return true
  return Date.now() - new Date(iso).getTime() <= rangeMs[range as keyof typeof rangeMs]
}

/** `?key=all` or missing means no filter. */
export const matchesFilter = (value: string, filter: string | null) =>
  !filter || filter === 'all' || value === filter

export const notFound = () => HttpResponse.json({ message: 'العنصر غير موجود' }, { status: 404 })

/**
 * Handlers match the configured API origin only. Matching any origin (a leading wildcard) would also catch
 * the app's own page navigations, since API paths like /support/clients mirror the UI routes.
 */
export const api = (path: string) => `${env.VITE_API_URL.replace(/\/$/, '')}${path}`
