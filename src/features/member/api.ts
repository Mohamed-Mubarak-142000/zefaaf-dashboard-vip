import { queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'

import { http } from '@/shared/api/http'

import type { IdentityStatus, PhotoVisibility, ServiceStatus } from '../clients/model'

export interface MemberOverview {
  name: string
  serviceStatus: ServiceStatus
  identityStatus: IdentityStatus
  /** Identity documents were never sent. */
  documentsSubmitted: boolean
  nominationsCount: number
  photoVisibility: PhotoVisibility
  /** Consent is only asked of female members. */
  askPhotoConsent: boolean
}

export const memberKeys = { overview: ['member', 'overview'] as const }

export const memberOverviewQuery = () =>
  queryOptions({
    queryKey: memberKeys.overview,
    queryFn: async () => (await http.get<MemberOverview>('/member/overview')).data,
  })

export function useSetPhotoVisibility() {
  const queryClient = useQueryClient()
  const t = useTranslations('member.photoConsent')
  return useMutation({
    mutationFn: async (visibility: Exclude<PhotoVisibility, 'unset'>) =>
      (await http.put<MemberOverview>('/member/photo-visibility', { visibility })).data,
    onSuccess: (overview) => {
      toast.success(t('saved'))
      queryClient.setQueryData(memberKeys.overview, overview)
    },
  })
}
