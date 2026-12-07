import { queryOptions } from '@tanstack/react-query'

import { http } from '@/shared/api/http'

export interface DashboardOverview {
  stats: {
    totalVip: number
    activeService: number
    pendingIdentity: number
    pendingNominations: number
    pendingIntroductions: number
  }
  /** Clients whose nominations wait for a support review, best match first. */
  awaitingReview: { id: string; name: string; bestMatch: number }[]
  pendingIntroductions: { id: string; requester: string; candidate: string; createdAt: string }[]
}

export const dashboardKeys = { overview: ['dashboard', 'overview'] as const }

export const dashboardOverviewQuery = () =>
  queryOptions({
    queryKey: dashboardKeys.overview,
    queryFn: async () => (await http.get<DashboardOverview>('/support/dashboard')).data,
  })

/** Sidebar counters share the overview request instead of firing their own. */
export const navCountersQuery = () =>
  queryOptions({
    ...dashboardOverviewQuery(),
    select: (data) => ({ pendingNominations: data.stats.pendingNominations }),
  })
