import { keepPreviousData, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'
import { z } from 'zod'

import { http } from '@/shared/api/http'
import { DEFAULT_PAGE_SIZE, type Paginated } from '@/shared/api/types'
import type { ReviewStatus } from '@/shared/config/lookups'

/** Labels: `editRequests.kind.*`. */
export type EditRequestKind = 'profile' | 'identity_photos'
export type ChangeDecision = 'accepted' | 'rejected'

export interface FieldChange {
  /** Field key (e.g. `age`); translated via `editRequests.fields.*` when known. */
  id: string
  /** Display name from the server, used when the key has no translation. */
  label: string
  previous: string
  next: string
  decision: ChangeDecision | null
}

export interface ImageChange {
  id: string
  previousUrl: string
  nextUrl: string
  decision: ChangeDecision | null
}

export interface EditRequest {
  id: string
  user: { name: string; email: string; photoUrl: string | null }
  kind: EditRequestKind
  createdAt: string
  status: ReviewStatus
  decidedBy: string | null
  decidedAt: string | null
  changes: FieldChange[]
  imageChanges: ImageChange[]
}

export type EditRequestCounts = Record<ReviewStatus, number>

export const editRequestParamsSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  status: z.enum(['pending', 'accepted', 'rejected']).catch('pending').default('pending'),
})

export type EditRequestParams = z.infer<typeof editRequestParamsSchema>

export const editRequestKeys = {
  all: ['edit-requests'] as const,
  list: (params: EditRequestParams) => [...editRequestKeys.all, 'list', params] as const,
  counts: () => [...editRequestKeys.all, 'counts'] as const,
  detail: (id: string) => [...editRequestKeys.all, 'detail', id] as const,
}

export const editRequestListQuery = (params: EditRequestParams) =>
  queryOptions({
    queryKey: editRequestKeys.list(params),
    queryFn: async ({ signal }) =>
      (
        await http.get<Paginated<EditRequest>>('/support/edit-requests', {
          params: { ...params, pageSize: DEFAULT_PAGE_SIZE },
          signal,
        })
      ).data,
    placeholderData: keepPreviousData,
  })

export const editRequestCountsQuery = () =>
  queryOptions({
    queryKey: editRequestKeys.counts(),
    queryFn: async () => (await http.get<EditRequestCounts>('/support/edit-requests/counts')).data,
  })

export const editRequestDetailQuery = (id: string) =>
  queryOptions({
    queryKey: editRequestKeys.detail(id),
    queryFn: async () => (await http.get<EditRequest>(`/support/edit-requests/${id}`)).data,
  })

export interface EditRequestReview {
  decisions: Record<string, ChangeDecision>
  /** Required when anything is rejected — sent to the user. */
  rejectionReason?: string
}

export function useReviewEditRequest(id: string) {
  const queryClient = useQueryClient()
  const t = useTranslations('editRequests.toast')
  return useMutation({
    mutationFn: async (review: EditRequestReview) =>
      (await http.post<EditRequest>(`/support/edit-requests/${id}/review`, review)).data,
    onSuccess: (request) => {
      toast.success(t('saved'))
      queryClient.setQueryData(editRequestKeys.detail(id), request)
      return queryClient.invalidateQueries({ queryKey: editRequestKeys.all })
    },
  })
}
