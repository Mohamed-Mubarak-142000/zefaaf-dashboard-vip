import { z } from 'zod'

import {
  genderValues,
  type DateRange,
  type Gender,
  type RequestSource,
  type ReviewStatus,
} from '@/shared/config/lookups'
import type { StatusTone } from '@/shared/ui/badge'

/* ------------------------------------------------------------------------------------------------
 * Entities
 * ----------------------------------------------------------------------------------------------*/

export type IdentityStatus = 'verified' | 'in_review' | 'unverified'
export type ServiceStatus = 'active' | 'awaiting_nomination' | 'not_started'
export type PhotoVisibility = 'shown' | 'hidden' | 'unset'

export interface ClientSummary {
  id: string
  name: string
  email: string
  phone: string
  dialCode: string
  country: string
  identityStatus: IdentityStatus
  serviceStatus: ServiceStatus
  createdAt: string
}

export interface ClientProfile extends ClientSummary {
  gender: Gender
  nationality: string | null
  governorate: string | null
  serviceStartAt: string | null
  serviceEndAt: string | null
  photoVisibility: PhotoVisibility
  /** Whether the client submitted identity documents. */
  documentsSubmitted: boolean
  hasPassword: boolean
}

export type IdentitySlot = 'id_front' | 'id_back' | 'photo_1' | 'photo_2'

export interface IdentityDocument {
  slot: IdentitySlot
  url: string | null
}

export interface ClientStats {
  total: number
  active: number
  pendingIdentity: number
  searching: number
}

export interface MatchResult {
  id: string
  candidateName: string
  matchName: string
  score: number
  source: RequestSource
  createdAt: string
  status: ReviewStatus
}

export type MatchFilter = 'all' | ReviewStatus

export interface MatchSummary {
  total: number
  counts: Record<MatchFilter, number>
  canSendNominations: boolean
}

export interface SentNomination {
  id: string
  candidateName: string
  userType: RequestSource
  sentAt: string
  method: 'vip_search'
  membership: 'vip_member'
  role: 'candidate'
}

export type SearchEngine = 'ai' | 'system'

export interface CandidateSearchState {
  status: 'idle' | 'running' | 'done' | 'stopped'
  engine: SearchEngine | null
  scanned: number
  found: number
  progress: number
  lastRunAt: string | null
}

/* ------------------------------------------------------------------------------------------------
 * Labels
 * ----------------------------------------------------------------------------------------------*/

/** Badge colour per identity status. Labels: `lookups.identityStatus.*`. Other enums are labelled
 * directly from `lookups.serviceStatus.*`, `lookups.identitySlot.*` and `lookups.photoVisibility.*`. */
export const identityStatusTone: Record<IdentityStatus, StatusTone> = {
  verified: 'success',
  in_review: 'warning',
  unverified: 'danger',
}

/* ------------------------------------------------------------------------------------------------
 * List filters (URL state)
 * ----------------------------------------------------------------------------------------------*/

export const clientListParamsSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  q: z.string().catch('').default(''),
  identity: z.enum(['all', 'verified', 'in_review', 'unverified']).catch('all').default('all'),
  service: z.enum(['all', 'active', 'awaiting_nomination', 'not_started']).catch('all').default('all'),
  range: z
    .enum(['all', 'today', 'week', 'month'] satisfies DateRange[])
    .catch('all')
    .default('all'),
})

export type ClientListParams = z.infer<typeof clientListParamsSchema>

/* ------------------------------------------------------------------------------------------------
 * Forms — messages are keys of `locales/<lang>/validation.json` (translated by <Field>).
 * ----------------------------------------------------------------------------------------------*/

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\d{6,15}$/, 'phone')

export const createVipClientSchema = z.object({
  name: z.string().trim().min(3, 'fullName'),
  email: z.email('email'),
  dialCode: z.string().min(1, 'dialCode'),
  phone: phoneSchema,
  gender: z.enum(genderValues, 'gender'),
  country: z.string().min(1, 'country'),
  nationality: z.string().min(1, 'nationality'),
  serviceStartAt: z.iso.date('serviceStartAt'),
})

export type CreateVipClientInput = z.infer<typeof createVipClientSchema>

export const clientProfileFormSchema = z.object({
  name: z.string().trim().min(3, 'fullName'),
  email: z.email('email'),
  dialCode: z.string().min(1, 'dialCode'),
  phone: phoneSchema,
  gender: z.enum(genderValues, 'gender'),
  country: z.string().min(1, 'country'),
  nationality: z.string().nullable(),
  governorate: z.string().nullable(),
  serviceStartAt: z.string().nullable(),
  serviceEndAt: z.string().nullable(),
})

export type ClientProfileFormValues = z.infer<typeof clientProfileFormSchema>
