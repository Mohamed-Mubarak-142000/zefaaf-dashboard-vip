import { queryOptions } from '@tanstack/react-query'
import { z } from 'zod'

import { http } from '@/shared/api/http'

export interface PendingNominationGroup {
  clientId: string
  clientName: string
  photoUrl: string | null
  pendingCount: number
  oldestPendingAt: string
  bestMatch: number
}

export interface PendingNominationsResponse {
  stats: { clientsAwaiting: number; totalPending: number; averagePerClient: number }
  items: PendingNominationGroup[]
}

/** Sort keys; labels come from `nominations.sort.<value>`. */
export const nominationSortValues = ['count', 'oldest', 'match'] as const
export type NominationSort = (typeof nominationSortValues)[number]

export const nominationParamsSchema = z.object({
  sort: z.enum(nominationSortValues).catch('count').default('count'),
})

export type NominationParams = z.infer<typeof nominationParamsSchema>

export const pendingNominationsQuery = (params: NominationParams) =>
  queryOptions({
    queryKey: ['nominations', 'pending', params] as const,
    queryFn: async () =>
      (await http.get<PendingNominationsResponse>('/support/nominations/pending', { params })).data,
  })
