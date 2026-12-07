import { keepPreviousData, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'

import { http } from '@/shared/api/http'
import { DEFAULT_PAGE_SIZE, type Paginated } from '@/shared/api/types'
import { useFormat } from '@/shared/i18n'

import type {
  CandidateSearchState,
  ClientListParams,
  ClientProfile,
  ClientProfileFormValues,
  ClientStats,
  ClientSummary,
  CreateVipClientInput,
  IdentityDocument,
  IdentitySlot,
  MatchFilter,
  MatchResult,
  MatchSummary,
  SearchEngine,
  SentNomination,
} from './model'
import type { ClientPreferences } from './preferences-fields'

/* ------------------------------------------------------------------------------------------------
 * Query keys — hierarchical so a whole branch can be invalidated at once.
 * ----------------------------------------------------------------------------------------------*/

export const clientKeys = {
  all: ['clients'] as const,
  lists: () => [...clientKeys.all, 'list'] as const,
  list: (params: ClientListParams) => [...clientKeys.lists(), params] as const,
  stats: () => [...clientKeys.all, 'stats'] as const,
  detail: (id: string) => [...clientKeys.all, 'detail', id] as const,
  documents: (id: string) => [...clientKeys.detail(id), 'documents'] as const,
  preferences: (id: string) => [...clientKeys.detail(id), 'preferences'] as const,
  search: (id: string) => [...clientKeys.detail(id), 'search'] as const,
  matches: (id: string, params?: MatchListParams) =>
    [...clientKeys.detail(id), 'matches', ...(params ? [params] : [])] as const,
  sent: (id: string, page?: number) => [...clientKeys.detail(id), 'sent', ...(page ? [page] : [])] as const,
}

/* ------------------------------------------------------------------------------------------------
 * Queries
 * ----------------------------------------------------------------------------------------------*/

export const clientListQuery = (params: ClientListParams) =>
  queryOptions({
    queryKey: clientKeys.list(params),
    queryFn: async ({ signal }) =>
      (
        await http.get<Paginated<ClientSummary>>('/support/clients', {
          params: { ...params, pageSize: DEFAULT_PAGE_SIZE },
          signal,
        })
      ).data,
    placeholderData: keepPreviousData,
  })

export const clientStatsQuery = () =>
  queryOptions({
    queryKey: clientKeys.stats(),
    queryFn: async () => (await http.get<ClientStats>('/support/clients/stats')).data,
  })

export const clientDetailQuery = (id: string) =>
  queryOptions({
    queryKey: clientKeys.detail(id),
    queryFn: async () => (await http.get<ClientProfile>(`/support/clients/${id}`)).data,
  })

export const clientCredentialsQuery = (id: string) =>
  queryOptions({
    queryKey: [...clientKeys.detail(id), 'credentials'] as const,
    queryFn: async () =>
      (await http.get<{ email: string; password: string }>(`/support/clients/${id}/credentials`)).data,
    gcTime: 0,
    staleTime: 0,
  })

export const clientDocumentsQuery = (id: string) =>
  queryOptions({
    queryKey: clientKeys.documents(id),
    queryFn: async () => (await http.get<IdentityDocument[]>(`/support/clients/${id}/documents`)).data,
  })

export const clientPreferencesQuery = (id: string) =>
  queryOptions({
    queryKey: clientKeys.preferences(id),
    queryFn: async () => (await http.get<ClientPreferences>(`/support/clients/${id}/preferences`)).data,
  })

export const candidateSearchQuery = (id: string) =>
  queryOptions({
    queryKey: clientKeys.search(id),
    queryFn: async () => (await http.get<CandidateSearchState>(`/support/clients/${id}/search`)).data,
    // Poll while a background search is running.
    refetchInterval: (query) => (query.state.data?.status === 'running' ? 1000 : false),
  })

export interface MatchListParams {
  page: number
  status: MatchFilter
  q: string
  source: string
}

export const matchListQuery = (id: string, params: MatchListParams) =>
  queryOptions({
    queryKey: clientKeys.matches(id, params),
    queryFn: async ({ signal }) =>
      (
        await http.get<Paginated<MatchResult> & { summary: MatchSummary }>(`/support/clients/${id}/matches`, {
          params: { ...params, pageSize: DEFAULT_PAGE_SIZE },
          signal,
        })
      ).data,
    placeholderData: keepPreviousData,
  })

export const sentNominationsQuery = (id: string, page: number) =>
  queryOptions({
    queryKey: clientKeys.sent(id, page),
    queryFn: async () =>
      (
        await http.get<Paginated<SentNomination>>(`/support/clients/${id}/nominations`, {
          params: { page, pageSize: DEFAULT_PAGE_SIZE },
        })
      ).data,
    placeholderData: keepPreviousData,
  })

/* ------------------------------------------------------------------------------------------------
 * Mutations
 * ----------------------------------------------------------------------------------------------*/

export function useCreateVipClient() {
  const t = useTranslations('clients.toasts')
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: CreateVipClientInput) =>
      (await http.post<ClientSummary>('/support/clients', input)).data,
    onSuccess: () => {
      toast.success(t('clientCreated'))
      return queryClient.invalidateQueries({ queryKey: clientKeys.all })
    },
  })
}

export function useUpdateClientProfile(id: string) {
  const t = useTranslations('clients.toasts')
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (values: ClientProfileFormValues) =>
      (await http.put<ClientProfile>(`/support/clients/${id}`, values)).data,
    onSuccess: (profile) => {
      toast.success(t('profileSaved'))
      queryClient.setQueryData(clientKeys.detail(id), profile)
      return queryClient.invalidateQueries({ queryKey: clientKeys.lists() })
    },
  })
}

export function useUploadIdentityDocuments(id: string) {
  const t = useTranslations('clients.toasts')
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (files: Partial<Record<IdentitySlot, File>>) => {
      const body = new FormData()
      for (const [slot, file] of Object.entries(files)) if (file) body.append(slot, file)
      return (await http.post<IdentityDocument[]>(`/support/clients/${id}/documents`, body)).data
    },
    onSuccess: (documents) => {
      toast.success(t('documentsUploaded'))
      queryClient.setQueryData(clientKeys.documents(id), documents)
      return queryClient.invalidateQueries({ queryKey: clientKeys.detail(id), exact: true })
    },
  })
}

export function useUpdatePreferences(id: string) {
  const t = useTranslations('clients.toasts')
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (values: ClientPreferences) =>
      (await http.put<ClientPreferences>(`/support/clients/${id}/preferences`, values)).data,
    onSuccess: (preferences) => {
      toast.success(t('preferencesSaved'))
      queryClient.setQueryData(clientKeys.preferences(id), preferences)
    },
  })
}

export function useStartCandidateSearch(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (engine: SearchEngine) =>
      (await http.post<CandidateSearchState>(`/support/clients/${id}/search`, { engine })).data,
    onSuccess: (state) => queryClient.setQueryData(clientKeys.search(id), state),
  })
}

export function useStopCandidateSearch(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async () => (await http.delete<CandidateSearchState>(`/support/clients/${id}/search`)).data,
    onSuccess: (state) => {
      queryClient.setQueryData(clientKeys.search(id), state)
      return queryClient.invalidateQueries({ queryKey: clientKeys.matches(id) })
    },
  })
}

export function useReviewMatches(id: string) {
  const t = useTranslations('clients.toasts')
  const format = useFormat()
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async (input: { ids: string[]; decision: 'accepted' | 'rejected' }) =>
      (await http.post(`/support/clients/${id}/matches/review`, input)).data,
    onSuccess: (_data, { ids, decision }) => {
      toast.success(
        t('matchesReviewed', { decision, count: ids.length, countLabel: format.number(ids.length) }),
      )
      return queryClient.invalidateQueries({ queryKey: clientKeys.matches(id) })
    },
  })
}
