import { UserMultiple02Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { useCallback, useMemo, useState } from 'react'
import { useTranslations } from 'use-intl'
import { z } from 'zod'

import { DEFAULT_PAGE_SIZE } from '@/shared/api/types'
import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { useLookups } from '@/shared/config/lookups'
import { useFormat } from '@/shared/i18n'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { TableCard } from '@/shared/ui/data-table'
import { EmptyState } from '@/shared/ui/empty-state'
import { Checkbox, SearchInput, Select } from '@/shared/ui/form'
import { Icon } from '@/shared/ui/icon'
import { Panel } from '@/shared/ui/panel'
import { SegmentedControl } from '@/shared/ui/segmented-control'
import { LoadingRegion, Skeleton } from '@/shared/ui/skeleton'

import { matchListQuery, useReviewMatches } from '../api'
import type { MatchResult } from '../model'
import { useClientId } from './client-context'
import { buildMatchColumns } from './matches-columns'
import { MatchProfileDialog } from './match-profile-dialog'

const paramsSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  status: z.enum(['all', 'pending', 'accepted', 'rejected']).catch('all').default('all'),
  q: z.string().catch('').default(''),
  source: z.enum(['all', 'smart', 'web', 'app']).catch('all').default('all'),
})

const statusFilters = ['all', 'pending', 'accepted', 'rejected'] as const

export function MatchesTab() {
  const t = useTranslations('clientDetails.matches')
  const tSource = useTranslations('lookups.requestSource')
  const format = useFormat()
  const { requestSourceOptions } = useLookups()
  const clientId = useClientId()
  const [params, setParams] = useSearchParamsState(paramsSchema)
  const [draft, setDraft] = useState({ q: params.q, source: params.source })
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [viewing, setViewing] = useState<MatchResult | null>(null)

  const list = useQuery(matchListQuery(clientId, params))
  const review = useReviewMatches(clientId)
  const rows = list.data?.items ?? []
  const summary = list.data?.summary

  const sourceFilter = useMemo(
    () => [{ value: 'all' as const, label: t('allSources') }, ...requestSourceOptions],
    [t, requestSourceOptions],
  )

  const applyParams = (patch: Partial<typeof params>) => {
    setSelected(new Set())
    setParams(patch)
  }

  const toggle = useCallback(
    (id: string, on: boolean) =>
      setSelected((prev) => {
        const next = new Set(prev)
        if (on) next.add(id)
        else next.delete(id)
        return next
      }),
    [],
  )

  const allSelected = rows.length > 0 && rows.every((row) => selected.has(row.id))

  const { mutate: reviewMutate, isPending: reviewing } = review
  const decide = useCallback(
    (ids: string[], decision: 'accepted' | 'rejected') =>
      reviewMutate({ ids, decision }, { onSuccess: () => setSelected(new Set()) }),
    [reviewMutate],
  )

  const columns = useMemo(
    () =>
      buildMatchColumns({
        t,
        tSource,
        format,
        isSelected: (id) => selected.has(id),
        onToggle: toggle,
        onView: setViewing,
        onDecide: (id, decision) => decide([id], decision),
        busy: reviewing,
      }),
    [t, tSource, format, selected, toggle, decide, reviewing],
  )

  const counts = summary?.counts
  const total = summary?.total ?? 0
  const selectedCount = format.number(selected.size)

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 rounded-[10rem] bg-surface p-2 max-lg:rounded-card lg:grid-cols-2">
        <div className="flex items-center gap-3 rounded-full bg-brand-soft px-4 py-2">
          <Icon icon={UserMultiple02Icon} size={24} className="text-ink" />
          <div className="flex flex-col gap-2">
            <p className="text-body text-ink">{t('title')}</p>
            <LoadingRegion
              loading={list.isPending}
              skeleton={<Skeleton className="my-0.5 h-3 w-72 max-w-full" />}
            >
              <p className="text-caption text-ink-subtle">
                {t('summary', {
                  count: total,
                  countLabel: format.number(total),
                  pageSize: format.number(DEFAULT_PAGE_SIZE),
                })}
              </p>
            </LoadingRegion>
          </div>
        </div>
        {summary && !summary.canSendNominations ? (
          <Alert shape="pill" title={t('cannotSend.title')}>
            <span className="font-light">{t('cannotSend.description')}</span>
          </Alert>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          aria-label={t('statusFilter')}
          tone="brand"
          bordered
          value={params.status}
          onValueChange={(status) => applyParams({ status })}
          options={statusFilters.map((value) => ({
            value,
            label: t(`status.${value}`),
            count: counts?.[value] ?? 0,
          }))}
        />
        <search>
          <form
            className="flex flex-wrap items-center gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              applyParams(draft)
            }}
          >
            <SearchInput
              placeholder={t('searchPlaceholder')}
              className="w-full sm:w-[17.375rem]"
              value={draft.q}
              onChange={(event) => setDraft((d) => ({ ...d, q: event.target.value }))}
            />
            <Select
              aria-label={t('source')}
              size="sm"
              className="w-full sm:w-[12.375rem]"
              options={sourceFilter}
              value={draft.source}
              onValueChange={(source) => setDraft((d) => ({ ...d, source }))}
            />
            <Button type="submit" size="md">
              {t('submitSearch')}
            </Button>
          </form>
        </search>
      </div>

      <Panel className="flex flex-col gap-4 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Checkbox
              id="select-all-matches"
              checked={allSelected}
              disabled={rows.length === 0}
              onCheckedChange={(on) => setSelected(on ? new Set(rows.map((row) => row.id)) : new Set())}
            />
            <label htmlFor="select-all-matches" className="cursor-pointer text-heading text-ink">
              {t('selectAll')}
            </label>
          </div>
          {selected.size > 0 ? (
            // DOM order follows reading order (clear → reject → accept), so it reads correctly in both directions.
            <div
              role="toolbar"
              aria-label={t('bulk.label')}
              className="flex items-center gap-2 rounded-full border border-line bg-surface p-2 text-body"
            >
              <button
                type="button"
                onClick={() => setSelected(new Set())}
                className="cursor-pointer rounded-full px-3 py-1.5 text-ink"
              >
                {t('bulk.clear')}
              </button>
              <button
                type="button"
                disabled={reviewing}
                onClick={() => decide([...selected], 'rejected')}
                className="cursor-pointer rounded-full border border-accent-line px-3 py-1.5 text-accent disabled:opacity-50"
              >
                {t('bulk.reject', { count: selectedCount })}
              </button>
              <button
                type="button"
                disabled={reviewing}
                onClick={() => decide([...selected], 'accepted')}
                className="cursor-pointer rounded-full bg-accent-soft px-3 py-1.5 text-accent disabled:opacity-50"
              >
                {t('bulk.accept', { count: selectedCount })}
              </button>
            </div>
          ) : null}
        </div>

        <TableCard
          columns={columns}
          data={list.data}
          isLoading={list.isPending}
          onPageChange={(page) => applyParams({ page })}
          isRowHighlighted={(row) => selected.has(row.id)}
          empty={<EmptyState message={t('empty')} />}
        />
      </Panel>

      <MatchProfileDialog
        match={viewing}
        onOpenChange={(open) => !open && setViewing(null)}
        onDecide={(decision) => viewing && decide([viewing.id], decision)}
        busy={reviewing}
      />
    </div>
  )
}

export { MatchesTab as Component }
