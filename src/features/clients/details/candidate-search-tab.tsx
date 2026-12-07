import { Search01Icon, SearchList02Icon, Time02Icon, UserMultiple02Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

import { paths } from '@/app/router/paths'
import { formatRelative } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Tag } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Icon } from '@/shared/ui/icon'
import { Panel, SectionHeader } from '@/shared/ui/panel'

import { candidateSearchQuery, useStartCandidateSearch, useStopCandidateSearch } from '../api'
import type { SearchEngine } from '../model'
import { useClient } from './client-context'
import { SearchProgressDialog } from './search-progress-dialog'

const engineLabel: Record<SearchEngine, string> = {
  ai: 'الذكاء الاصطناعي',
  system: 'خوارزمية النظام',
}

export function CandidateSearchTab() {
  const client = useClient()
  const navigate = useNavigate()
  const { data: search } = useQuery(candidateSearchQuery(client.id))
  const start = useStartCandidateSearch(client.id)
  const stop = useStopCandidateSearch(client.id)

  const running = search?.status === 'running'

  const stopAndShowResults = async () => {
    if (running) await stop.mutateAsync()
    navigate(paths.support.clientTab(client.id, 'matches'))
  }

  return (
    <Panel className="flex flex-col gap-6 px-4">
      <SectionHeader
        title="البحث عن مرشحين"
        description="ابحث في المنصة عن مرشحين جدد بناءً على تفضيلات الشريك المحفوظة أعلاه. المرشحون الذين تمت مراجعتهم سابقاً لن يظهروا مرة أخرى. يعمل البحث في الخلفية على دفعات من 20 مرشحاً — ستظهر النتائج تلقائياً بمجرد الانتهاء."
      />

      {search?.lastRunAt ? (
        <ul className="flex flex-wrap items-center gap-6" aria-label="آخر بحث">
          <li className="flex items-center gap-4 rounded-full bg-brand-soft px-3 py-2 text-body text-ink">
            <Icon icon={Search01Icon} size={24} mirrored />
            آخر بحث ({search.engine ? engineLabel[search.engine] : '-'})
          </li>
          <li>
            <Tag tone="soft" size="lg" icon={SearchList02Icon} className="gap-4">
              فُحص {search.scanned} مرشح
            </Tag>
          </li>
          <li>
            <Tag tone="soft" size="lg" icon={UserMultiple02Icon} className="gap-4">
              وُجد {search.found} تطابق
            </Tag>
          </li>
          <li>
            <Tag tone="neutral" size="lg" icon={Time02Icon} className="gap-4">
              {formatRelative(search.lastRunAt)}
            </Tag>
          </li>
        </ul>
      ) : null}

      <div className="flex flex-wrap items-center gap-6">
        <Alert className="min-w-[320px] flex-1">
          استخدم خوارزمية النظام إذا تعذّر الوصول إلى خدمة الذكاء الاصطناعي (مثلاً أثناء العمل محلياً بدون
          إنترنت) — تعتمد على مطابقة التفضيلات المحفوظة مباشرة من قاعدة البيانات دون الحاجة لأي خدمة خارجية.
        </Alert>
        <div className="flex gap-4">
          <Button
            onClick={() => start.mutate('ai')}
            disabled={running}
            loading={start.isPending && start.variables === 'ai'}
          >
            البحث بالذكاء الاصطناعي
          </Button>
          <Button
            variant="outline"
            onClick={() => start.mutate('system')}
            disabled={running}
            loading={start.isPending && start.variables === 'system'}
          >
            البحث بخوارزمية النظام
          </Button>
        </div>
      </div>

      <SearchProgressDialog
        // Opens for a running search, and stays open to show completion of a search started here.
        open={running || (search?.status === 'done' && start.isSuccess)}
        search={search}
        stopping={stop.isPending}
        onStop={stopAndShowResults}
        onClose={() => start.reset()}
      />
    </Panel>
  )
}

export { CandidateSearchTab as Component }
