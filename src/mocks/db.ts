/**
 * In-memory fake database for the MSW mock API. Deterministic (seeded) so screenshots and tests
 * are stable. Never imported by application code — only by mock handlers and tests.
 */
import type {
  CandidateSearchState,
  ClientProfile,
  IdentityDocument,
  MatchResult,
  SentNomination,
} from '@/features/clients/model'
import type { ClientPreferences } from '@/features/clients/preferences-fields'
import type { EditRequest } from '@/features/edit-requests/api'
import type { IntroductionRequest } from '@/features/introductions/api'
import type { MemberOverview } from '@/features/member/api'
import type { RequestSource, ReviewStatus } from '@/shared/config/lookups'

function seeded(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const rand = seeded(42)
const pick = <T>(items: readonly T[]): T => items[Math.floor(rand() * items.length)] as T
const int = (min: number, max: number) => Math.floor(rand() * (max - min + 1)) + min
const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()

const names = [
  'Mohamed Ali',
  'Ahmed Hossam',
  'Rana Ali',
  'Heba Ahmed',
  'Lobna Essam',
  'Seham Anter',
  'Sara Mostafa',
  'Omar Khaled',
  'Mariam Adel',
  'Youssef Samir',
  'Nour Hassan',
  'Laila Zakaria',
]
const candidateNames = [
  'Mohamed Emad',
  'Isabella Garcia',
  'Liam Johnson',
  'Ethan Miller',
  'Olivia Smith',
  'Mia Wilson',
  'Aiden Brown',
  'James Davis',
  'Sophia Turner',
  'Ahmed Mostafa',
]
const arabicNames = ['محمد عماد', 'أحمد مصطفى', 'سارة علي', 'ليلى زكريا', 'منى حسن', 'يوسف سمير']
const countries = ['EG', 'DZ', 'SA', 'MA', 'NL'] as const
const sources: RequestSource[] = ['smart', 'web', 'app']
const statuses: ReviewStatus[] = ['accepted', 'pending', 'rejected']

/* --------------------------------------------------------------------------------------------- */

export const clients: ClientProfile[] = Array.from({ length: 38 }, (_, index) => {
  const name = names[index % names.length] as string
  const identityStatus = pick(['verified', 'in_review', 'unverified'] as const)
  return {
    id: `c${index + 1}`,
    name,
    email: `${name.split(' ')[0]?.toLowerCase()}${index + 1}@gmail.com`,
    phone: `0102172${String(3600 + index).padStart(4, '0')}`,
    dialCode: '+20',
    country: pick(countries),
    identityStatus,
    serviceStatus: pick(['active', 'awaiting_nomination'] as const),
    createdAt: minutesAgo(index * 60 * 20),
    gender: 'female',
    nationality: 'EG',
    governorate: null,
    serviceStartAt: null,
    serviceEndAt: null,
    photoVisibility: 'unset',
    documentsSubmitted: identityStatus !== 'unverified',
    hasPassword: true,
  }
})

export const documents = new Map<string, IdentityDocument[]>()
export const getDocuments = (clientId: string) =>
  documents.get(clientId) ??
  (['id_front', 'id_back', 'photo_1', 'photo_2'] as const).map((slot) => ({ slot, url: null }))

export const preferences = new Map<string, ClientPreferences>()
export const getPreferences = (clientId: string): ClientPreferences =>
  preferences.get(clientId) ?? { account: {}, partner: {} }

export const searches = new Map<string, CandidateSearchState>()
export const getSearch = (clientId: string): CandidateSearchState =>
  searches.get(clientId) ?? {
    status: 'done',
    engine: 'ai',
    scanned: 29,
    found: 29,
    progress: 100,
    lastRunAt: minutesAgo(60 * 48),
  }

const matchesByClient = new Map<string, MatchResult[]>()
export const getMatches = (clientId: string) => {
  let list = matchesByClient.get(clientId)
  if (!list) {
    list = Array.from({ length: 30 }, (_, index) => ({
      id: `${clientId}-m${index + 1}`,
      candidateName: 'zinab mohamed',
      matchName: pick(candidateNames),
      score: int(50, 98),
      source: pick(sources),
      createdAt: minutesAgo(index * 37),
      status: 'pending' as ReviewStatus,
    }))
    matchesByClient.set(clientId, list)
  }
  return list
}

export const sentNominations: SentNomination[] = Array.from({ length: 24 }, (_, index) => ({
  id: `s${index + 1}`,
  candidateName: 'zinab mohamed',
  userType: pick(sources),
  sentAt: minutesAgo(index * 90),
  method: 'vip_search',
  membership: 'vip_member',
  role: 'candidate',
}))

export const introductions: IntroductionRequest[] = Array.from({ length: 46 }, (_, index) => ({
  id: `i${index + 1}`,
  requester: 'zinab mohamed',
  candidate: pick(candidateNames),
  source: pick(sources),
  createdAt: minutesAgo(index * 240),
  status: pick(statuses),
}))

const idCardSvg = (label: string, hue: number) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="232" height="155" viewBox="0 0 232 155"><rect width="232" height="155" rx="10" fill="hsl(${hue} 55% 85%)"/><rect x="14" y="30" width="60" height="78" rx="4" fill="#fff"/><g fill="hsl(${hue} 30% 40%)"><rect x="90" y="36" width="110" height="8" rx="4"/><rect x="90" y="56" width="90" height="8" rx="4"/><rect x="90" y="76" width="120" height="8" rx="4"/></g><text x="116" y="140" font-size="12" text-anchor="middle" fill="#393a3b">${label}</text></svg>`,
  )}`

export const editRequests: EditRequest[] = Array.from({ length: 22 }, (_, index) => {
  const kind = index % 3 === 1 ? 'identity_photos' : 'profile'
  const status: ReviewStatus = index < 10 ? 'pending' : index < 20 ? 'accepted' : 'rejected'
  const decided = status !== 'pending'
  return {
    id: `e${index + 1}`,
    user: { name: 'Mohamed Ali', email: 'moh661324@gmail.com', photoUrl: null },
    kind,
    createdAt: minutesAgo(index * 300 + 60),
    status,
    decidedBy: decided ? 'Rana Mabrouk (الدعم)' : null,
    decidedAt: decided ? minutesAgo(index * 300) : null,
    changes:
      kind === 'profile'
        ? [
            {
              id: 'age',
              label: 'العمر',
              previous: '25',
              next: '27',
              decision: decided ? (status === 'accepted' ? 'accepted' : 'rejected') : null,
            },
            {
              id: 'job',
              label: 'الوظيفة',
              previous: 'محاسب',
              next: 'مهندس',
              decision: decided ? (status === 'accepted' ? 'accepted' : 'rejected') : null,
            },
          ]
        : [],
    imageChanges:
      kind === 'identity_photos'
        ? [
            {
              id: 'id_front',
              previousUrl: idCardSvg('صورة الهوية سابقا', 30),
              nextUrl: idCardSvg('صورة الهوية الجديدة', 200),
              decision: decided ? (status === 'accepted' ? 'accepted' : 'rejected') : null,
            },
          ]
        : [],
  }
})

export const pendingNominationGroups = clients.slice(0, 6).map((client, index) => ({
  clientId: client.id,
  clientName: arabicNames[index % arabicNames.length] as string,
  photoUrl: null,
  pendingCount: int(5, 30),
  oldestPendingAt: minutesAgo(int(5, 600)),
  bestMatch: int(50, 95),
}))

export const memberOverview: MemberOverview = {
  name: 'Seham Anter',
  serviceStatus: 'not_started',
  identityStatus: 'in_review',
  documentsSubmitted: false,
  nominationsCount: 0,
  photoVisibility: 'unset',
  askPhotoConsent: true,
}
