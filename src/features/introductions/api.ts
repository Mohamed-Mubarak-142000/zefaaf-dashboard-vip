import { keepPreviousData, queryOptions } from '@tanstack/react-query'
import { z } from 'zod'

import { http } from '@/shared/api/http'
import { DEFAULT_PAGE_SIZE, type Paginated } from '@/shared/api/types'
import type { RequestSource, ReviewStatus } from '@/shared/config/lookups'

export interface IntroductionRequest {
  id: string
  requester: string
  candidate: string
  source: RequestSource
  createdAt: string
  status: ReviewStatus
}

export interface IntroductionStats {
  pending: number
  accepted: number
  rejected: number
}

export const introductionParamsSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  status: z.enum(['all', 'pending', 'accepted', 'rejected']).catch('all').default('all'),
  source: z.enum(['all', 'smart', 'web', 'app']).catch('all').default('all'),
  range: z.enum(['all', 'today', 'week', 'month']).catch('all').default('all'),
})

export type IntroductionParams = z.infer<typeof introductionParamsSchema>

export const introductionKeys = {
  all: ['introductions'] as const,
  list: (params: IntroductionParams) => [...introductionKeys.all, 'list', params] as const,
  stats: () => [...introductionKeys.all, 'stats'] as const,
}

export const introductionListQuery = (params: IntroductionParams) =>
  queryOptions({
    queryKey: introductionKeys.list(params),
    queryFn: async ({ signal }) =>
      (
        await http.get<Paginated<IntroductionRequest>>('/support/introductions', {
          params: { ...params, pageSize: DEFAULT_PAGE_SIZE },
          signal,
        })
      ).data,
    placeholderData: keepPreviousData,
  })

export const introductionStatsQuery = () =>
  queryOptions({
    queryKey: introductionKeys.stats(),
    queryFn: async () => (await http.get<IntroductionStats>('/support/introductions/stats')).data,
  })
