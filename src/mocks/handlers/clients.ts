import { http, HttpResponse } from 'msw'

import type {
  ClientProfile,
  CreateVipClientInput,
  IdentitySlot,
  SearchEngine,
} from '@/features/clients/model'
import type { ClientPreferences } from '@/features/clients/preferences-fields'

import * as db from '../db'
import { api, inRange, latency, matchesFilter, notFound, paginate } from '../utils'

const findClient = (id: string | readonly string[] | undefined) => db.clients.find((c) => c.id === id)

/** Simulated background search progress, advanced on every poll. */
const searchTimers = new Map<string, number>()

export const clientHandlers = [
  http.get(api('/support/clients/stats'), async () => {
    await latency()
    return HttpResponse.json({
      total: db.clients.length,
      active: db.clients.filter((c) => c.serviceStatus === 'active').length,
      pendingIdentity: db.clients.filter((c) => c.identityStatus !== 'verified').length,
      searching: [...db.searches.values()].filter((s) => s.status === 'running').length,
    })
  }),

  http.get(api('/support/clients'), async ({ request }) => {
    await latency()
    const url = new URL(request.url)
    const q = url.searchParams.get('q')?.trim().toLowerCase() ?? ''
    const rows = db.clients.filter(
      (c) =>
        (!q || c.name.toLowerCase().includes(q) || c.email.includes(q) || c.phone.includes(q)) &&
        matchesFilter(c.identityStatus, url.searchParams.get('identity')) &&
        matchesFilter(c.serviceStatus, url.searchParams.get('service')) &&
        inRange(c.createdAt, url.searchParams.get('range')),
    )
    return HttpResponse.json(paginate(rows, url))
  }),

  http.post(api('/support/clients'), async ({ request }) => {
    await latency()
    const input = (await request.json()) as CreateVipClientInput
    if (db.clients.some((c) => c.email === input.email)) {
      return HttpResponse.json({ message: 'البريد الإلكتروني مستخدم بالفعل' }, { status: 409 })
    }
    const client: ClientProfile = {
      ...input,
      id: `c${db.clients.length + 1}`,
      identityStatus: 'unverified',
      serviceStatus: 'awaiting_nomination',
      createdAt: new Date().toISOString(),
      governorate: null,
      serviceEndAt: null,
      photoVisibility: 'unset',
      documentsSubmitted: false,
      hasPassword: true,
    }
    db.clients.unshift(client)
    return HttpResponse.json(client, { status: 201 })
  }),

  http.get(api('/support/clients/:id'), async ({ params }) => {
    await latency()
    return findClient(params.id) ? HttpResponse.json(findClient(params.id)) : notFound()
  }),

  http.put(api('/support/clients/:id'), async ({ params, request }) => {
    await latency()
    const client = findClient(params.id)
    if (!client) return notFound()
    Object.assign(client, (await request.json()) as Partial<ClientProfile>)
    return HttpResponse.json(client)
  }),

  http.get(api('/support/clients/:id/credentials'), async ({ params }) => {
    await latency()
    const client = findClient(params.id)
    return client ? HttpResponse.json({ email: client.email, password: 'Zf-48213a' }) : notFound()
  }),

  http.get(api('/support/clients/:id/documents'), async ({ params }) => {
    await latency()
    return HttpResponse.json(db.getDocuments(String(params.id)))
  }),

  http.post(api('/support/clients/:id/documents'), async ({ params, request }) => {
    await latency()
    const id = String(params.id)
    const form = await request.formData()
    const docs = db.getDocuments(id).map((doc) => {
      const file = form.get(doc.slot as IdentitySlot)
      return file instanceof File ? { ...doc, url: URL.createObjectURL(file) } : doc
    })
    db.documents.set(id, docs)
    const client = findClient(id)
    if (client) Object.assign(client, { identityStatus: 'verified', documentsSubmitted: true })
    return HttpResponse.json(docs)
  }),

  http.get(api('/support/clients/:id/preferences'), async ({ params }) => {
    await latency()
    return HttpResponse.json(db.getPreferences(String(params.id)))
  }),

  http.put(api('/support/clients/:id/preferences'), async ({ params, request }) => {
    await latency()
    const prefs = (await request.json()) as ClientPreferences
    db.preferences.set(String(params.id), prefs)
    return HttpResponse.json(prefs)
  }),

  http.get(api('/support/clients/:id/search'), async ({ params }) => {
    const id = String(params.id)
    const state = db.getSearch(id)
    if (state.status === 'running') {
      const ticks = (searchTimers.get(id) ?? 0) + 1
      searchTimers.set(id, ticks)
      const progress = Math.min(100, ticks * 12)
      const next = {
        ...state,
        progress,
        scanned: Math.round((progress / 100) * 20),
        found: Math.round((progress / 100) * 9),
        status: progress >= 100 ? ('done' as const) : ('running' as const),
      }
      db.searches.set(id, next)
      return HttpResponse.json(next)
    }
    return HttpResponse.json(state)
  }),

  http.post(api('/support/clients/:id/search'), async ({ params, request }) => {
    await latency()
    const id = String(params.id)
    const { engine } = (await request.json()) as { engine: SearchEngine }
    searchTimers.set(id, 0)
    const state = {
      status: 'running' as const,
      engine,
      scanned: 0,
      found: 0,
      progress: 0,
      lastRunAt: new Date().toISOString(),
    }
    db.searches.set(id, state)
    return HttpResponse.json(state)
  }),

  http.delete(api('/support/clients/:id/search'), async ({ params }) => {
    await latency()
    const id = String(params.id)
    const state = { ...db.getSearch(id), status: 'stopped' as const }
    db.searches.set(id, state)
    return HttpResponse.json(state)
  }),

  http.get(api('/support/clients/:id/matches'), async ({ params, request }) => {
    await latency()
    const url = new URL(request.url)
    const all = db.getMatches(String(params.id))
    const q = url.searchParams.get('q')?.trim().toLowerCase() ?? ''
    const source = url.searchParams.get('source')
    const searched = all.filter(
      (m) =>
        (!q || m.matchName.toLowerCase().includes(q) || m.candidateName.toLowerCase().includes(q)) &&
        matchesFilter(m.source, source),
    )
    const rows = searched.filter((m) => matchesFilter(m.status, url.searchParams.get('status')))
    const count = (status: string) => searched.filter((m) => m.status === status).length
    const client = findClient(params.id)
    return HttpResponse.json({
      ...paginate(rows, url),
      summary: {
        total: all.length,
        counts: {
          all: searched.length,
          pending: count('pending'),
          accepted: count('accepted'),
          rejected: count('rejected'),
        },
        canSendNominations: client?.photoVisibility !== 'unset',
      },
    })
  }),

  http.post(api('/support/clients/:id/matches/review'), async ({ params, request }) => {
    await latency()
    const { ids, decision } = (await request.json()) as { ids: string[]; decision: 'accepted' | 'rejected' }
    for (const match of db.getMatches(String(params.id))) if (ids.includes(match.id)) match.status = decision
    return HttpResponse.json({ updated: ids.length })
  }),

  http.get(api('/support/clients/:id/nominations'), async ({ request }) => {
    await latency()
    return HttpResponse.json(paginate(db.sentNominations, new URL(request.url)))
  }),
]
