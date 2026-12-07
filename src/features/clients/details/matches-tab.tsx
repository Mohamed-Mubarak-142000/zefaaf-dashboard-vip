import { UserMultiple02Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { useCallback, useMemo, useState } from 'react'
import { z } from 'zod'

import { useSearchParamsState } from '@/shared/hooks/use-search-params-state'
import { requestSourceOptions } from '@/shared/config/lookups'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { TableCard } from '@/shared/ui/data-table'
import { EmptyState } from '@/shared/ui/empty-state'
import { Checkbox, SearchInput, Select } from '@/shared/ui/form'
import { Icon } from '@/shared/ui/icon'
import { Panel } from '@/shared/ui/panel'
import { SegmentedControl } from '@/shared/ui/segmented-control'

import { matchListQuery, useReviewMatches } from '../api'
import type { MatchResult } from '../model'
import { useClient } from './client-context'
import { buildMatchColumns } from './matches-columns'
import { MatchProfileDialog } from './match-profile-dialog'

const paramsSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1).default(1),
  status: z.enum(['all', 'pending', 'accepted', 'rejected']).catch('all').default('all'),
  q: z.string().catch('').default(''),
  source: z.enum(['all', 'smart', 'web', 'app']).catch('all').default('all'),
})

const sourceFilter = [{ value: 'all', label: 'كل المصادر' }, ...requestSourceOptions] as const

export function MatchesTab() {
  const client = useClient()
  const [params, setParams] = useSearchParamsState(paramsSchema)
  const [draft, setDraft] = useState({ q: params.q, source: params.source })
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [viewing, setViewing] = useState<MatchResult | null>(null)

  const list = useQuery(matchListQuery(client.id, params))
  const review = useReviewMatches(client.id)
  const rows = list.data?.items ?? []
  const summary = list.data?.summary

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
        isSelected: (id) => selected.has(id),
        onToggle: toggle,
        onView: setViewing,
        onDecide: (id, decision) => decide([id], decision),
        busy: reviewing,
      }),
    [selected, toggle, decide, reviewing],
  )

  const counts = summary?.counts

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 rounded-[160px] bg-surface p-2 max-lg:rounded-card lg:grid-cols-2">
        <div className="flex items-center gap-3 rounded-full bg-brand-soft px-4 py-2">
          <Icon icon={UserMultiple02Icon} size={24} className="text-ink" />
          <div className="flex flex-col gap-2">
            <p className="text-body text-ink">نتائج المطابقة</p>
            <p className="text-caption text-ink-subtle">
              {summary?.total ?? 0} مرشح، مرتّبون حسب نسبة التطابق — أفضل 20 في كل صفحة.
            </p>
          </div>
        </div>
        {summary && !summary.canSendNominations ? (
          <Alert shape="pill" title="لا يمكن إرسال إيميلات الترشيح لهذا العميل بعد">
            <span className="font-light">بانتظار تحديد العميل خيار إظهار صورته لتفعيل الإرسال.</span>
          </Alert>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          aria-label="تصفية حسب الحالة"
          tone="brand"
          bordered
          value={params.status}
          onValueChange={(status) => applyParams({ status })}
          options={[
            { value: 'all', label: 'الكل', count: counts?.all ?? 0 },
            { value: 'pending', label: 'قيد المراجعة', count: counts?.pending ?? 0 },
            { value: 'accepted', label: 'مقبول', count: counts?.accepted ?? 0 },
            { value: 'rejected', label: 'مرفوض', count: counts?.rejected ?? 0 },
          ]}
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
              placeholder="ابحث باسم المرشح"
              className="w-[278px]"
              value={draft.q}
              onChange={(event) => setDraft((d) => ({ ...d, q: event.target.value }))}
            />
            <Select
              aria-label="المصدر"
              size="sm"
              className="w-[198px]"
              options={sourceFilter}
              value={draft.source}
              onValueChange={(source) => setDraft((d) => ({ ...d, source }))}
            />
            <Button type="submit" size="md">
              بحث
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
              تحديد الكل
            </label>
          </div>
          {selected.size > 0 ? (
            <div
              role="toolbar"
              aria-label="إجراءات المحدد"
              className="flex items-center gap-2 rounded-full border border-line bg-surface p-2 text-body"
            >
              <button
                type="button"
                onClick={() => setSelected(new Set())}
                className="cursor-pointer rounded-full px-3 py-1.5 text-ink"
              >
                إلغاء التحديد
              </button>
              <button
                type="button"
                disabled={reviewing}
                onClick={() => decide([...selected], 'rejected')}
                className="cursor-pointer rounded-full border border-accent-line px-3 py-1.5 text-accent disabled:opacity-50"
              >
                رفض المحدد ({selected.size})
              </button>
              <button
                type="button"
                disabled={reviewing}
                onClick={() => decide([...selected], 'accepted')}
                className="cursor-pointer rounded-full bg-accent-soft px-3 py-1.5 text-accent disabled:opacity-50"
              >
                قبول المحدد ({selected.size})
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
          empty={<EmptyState message="لا توجد نتائج مطابقة في هذه الفئة." />}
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
