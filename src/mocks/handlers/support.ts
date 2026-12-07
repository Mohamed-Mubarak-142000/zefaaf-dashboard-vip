import { http, HttpResponse } from 'msw'

import type { ChangeDecision, EditRequestReview } from '@/features/edit-requests/api'

import * as db from '../db'
import { api, inRange, latency, matchesFilter, notFound, paginate } from '../utils'

export const supportHandlers = [
  /* Dashboard ---------------------------------------------------------------------------------- */
  http.get(api('/support/dashboard'), async () => {
    await latency()
    const pendingIntros = db.introductions.filter((i) => i.status === 'pending')
    return HttpResponse.json({
      stats: {
        totalVip: db.clients.length,
        activeService: db.clients.filter((c) => c.serviceStatus === 'active').length,
        pendingIdentity: db.clients.filter((c) => c.identityStatus !== 'verified').length,
        pendingNominations: db.pendingNominationGroups.length,
        pendingIntroductions: pendingIntros.length,
      },
      awaitingReview: db.pendingNominationGroups
        .slice(0, 4)
        .map((g) => ({ id: g.clientId, name: g.clientName, bestMatch: g.bestMatch })),
      pendingIntroductions: pendingIntros.slice(0, 5).map(({ id, requester, candidate, createdAt }) => ({
        id,
        requester,
        candidate,
        createdAt,
      })),
    })
  }),

  /* Pending nominations ------------------------------------------------------------------------ */
  http.get(api('/support/nominations/pending'), async ({ request }) => {
    await latency()
    const sort = new URL(request.url).searchParams.get('sort')
    const items = db.pendingNominationGroups.toSorted((a, b) =>
      sort === 'oldest'
        ? a.oldestPendingAt.localeCompare(b.oldestPendingAt)
        : sort === 'match'
          ? b.bestMatch - a.bestMatch
          : b.pendingCount - a.pendingCount,
    )
    const totalPending = items.reduce((sum, g) => sum + g.pendingCount, 0)
    return HttpResponse.json({
      stats: {
        clientsAwaiting: items.length,
        totalPending,
        averagePerClient: items.length ? Math.round(totalPending / items.length) : 0,
      },
      items,
    })
  }),

  /* Introductions ------------------------------------------------------------------------------ */
  http.get(api('/support/introductions/stats'), async () => {
    await latency()
    const count = (status: string) => db.introductions.filter((i) => i.status === status).length
    return HttpResponse.json({
      pending: count('pending'),
      accepted: count('accepted'),
      rejected: count('rejected'),
    })
  }),

  http.get(api('/support/introductions'), async ({ request }) => {
    await latency()
    const url = new URL(request.url)
    const rows = db.introductions.filter(
      (i) =>
        matchesFilter(i.status, url.searchParams.get('status')) &&
        matchesFilter(i.source, url.searchParams.get('source')) &&
        inRange(i.createdAt, url.searchParams.get('range')),
    )
    return HttpResponse.json(paginate(rows, url))
  }),

  /* Edit requests ------------------------------------------------------------------------------ */
  http.get(api('/support/edit-requests/counts'), async () => {
    await latency()
    const count = (status: string) => db.editRequests.filter((r) => r.status === status).length
    return HttpResponse.json({
      pending: count('pending'),
      accepted: count('accepted'),
      rejected: count('rejected'),
    })
  }),

  http.get(api('/support/edit-requests'), async ({ request }) => {
    await latency()
    const url = new URL(request.url)
    const rows = db.editRequests.filter((r) => matchesFilter(r.status, url.searchParams.get('status')))
    return HttpResponse.json(paginate(rows, url))
  }),

  http.get(api('/support/edit-requests/:id'), async ({ params }) => {
    await latency()
    const request = db.editRequests.find((r) => r.id === params.id)
    return request ? HttpResponse.json(request) : notFound()
  }),

  http.post(api('/support/edit-requests/:id/review'), async ({ params, request }) => {
    await latency()
    const editRequest = db.editRequests.find((r) => r.id === params.id)
    if (!editRequest) return notFound()
    const { decisions } = (await request.json()) as EditRequestReview
    const apply = <T extends { id: string; decision: ChangeDecision | null }>(item: T) => ({
      ...item,
      decision: decisions[item.id] ?? item.decision,
    })
    editRequest.changes = editRequest.changes.map(apply)
    editRequest.imageChanges = editRequest.imageChanges.map(apply)
    const all = [...editRequest.changes, ...editRequest.imageChanges]
    if (all.every((c) => c.decision)) {
      editRequest.status = all.some((c) => c.decision === 'accepted') ? 'accepted' : 'rejected'
      editRequest.decidedBy = 'Rana Mabrouk (الدعم)'
      editRequest.decidedAt = new Date().toISOString()
    }
    return HttpResponse.json(editRequest)
  }),
]

export const memberHandlers = [
  http.get(api('/member/overview'), async () => {
    await latency()
    return HttpResponse.json(db.memberOverview)
  }),

  http.put(api('/member/photo-visibility'), async ({ request }) => {
    await latency()
    const { visibility } = (await request.json()) as { visibility: 'shown' | 'hidden' }
    db.memberOverview.photoVisibility = visibility
    return HttpResponse.json(db.memberOverview)
  }),
]
