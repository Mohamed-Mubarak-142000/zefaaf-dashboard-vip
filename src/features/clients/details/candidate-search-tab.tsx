import { Search01Icon, SearchList02Icon, Time02Icon, UserMultiple02Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { useTranslations } from 'use-intl'

import { paths } from '@/app/router/paths'
import { useFormat } from '@/shared/i18n'
import { Alert } from '@/shared/ui/alert'
import { Tag } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Icon } from '@/shared/ui/icon'
import { Panel, SectionHeader } from '@/shared/ui/panel'
import { LoadingRegion, Skeleton } from '@/shared/ui/skeleton'

import { candidateSearchQuery, useStartCandidateSearch, useStopCandidateSearch } from '../api'
import { useClientId } from './client-context'
import { SearchProgressDialog } from './search-progress-dialog'

export function CandidateSearchTab() {
  const t = useTranslations('clientDetails.search')
  const format = useFormat()
  const clientId = useClientId()
  const navigate = useNavigate()
  const { data: search, isPending } = useQuery(candidateSearchQuery(clientId))
  const start = useStartCandidateSearch(clientId)
  const stop = useStopCandidateSearch(clientId)

  const running = search?.status === 'running'

  const stopAndShowResults = async () => {
    if (running) await stop.mutateAsync()
    navigate(paths.support.clientTab(clientId, 'matches'))
  }

  return (
    <Panel className="flex flex-col gap-6 px-4">
      <SectionHeader title={t('title')} description={t('description')} />

      <LoadingRegion
        loading={isPending}
        skeleton={
          <div className="flex flex-wrap items-center gap-6">
            {['w-56', 'w-40', 'w-36', 'w-32'].map((width) => (
              <Skeleton key={width} className={`h-10 rounded-full ${width}`} />
            ))}
          </div>
        }
      >
        {search?.lastRunAt ? (
          <ul className="flex flex-wrap items-center gap-6" aria-label={t('lastRunLabel')}>
            <li className="flex items-center gap-4 rounded-full bg-brand-soft px-3 py-2 text-body text-ink">
              <Icon icon={Search01Icon} size={24} mirrored />
              {t('lastRun', { engine: search.engine ? t(`engines.${search.engine}`) : '-' })}
            </li>
            <li>
              <Tag tone="soft" size="lg" icon={SearchList02Icon} className="gap-4">
                {t('scanned', { count: search.scanned, countLabel: format.number(search.scanned) })}
              </Tag>
            </li>
            <li>
              <Tag tone="soft" size="lg" icon={UserMultiple02Icon} className="gap-4">
                {t('found', { count: search.found, countLabel: format.number(search.found) })}
              </Tag>
            </li>
            <li>
              <Tag tone="neutral" size="lg" icon={Time02Icon} className="gap-4">
                {format.relative(search.lastRunAt)}
              </Tag>
            </li>
          </ul>
        ) : null}
      </LoadingRegion>

      <div className="flex flex-wrap items-center gap-6">
        <Alert className="min-w-[20rem] flex-1">{t('systemHint')}</Alert>
        <div className="flex flex-wrap gap-4">
          <Button
            onClick={() => start.mutate('ai')}
            disabled={running || isPending}
            loading={start.isPending && start.variables === 'ai'}
          >
            {t('runAi')}
          </Button>
          <Button
            variant="outline"
            onClick={() => start.mutate('system')}
            disabled={running || isPending}
            loading={start.isPending && start.variables === 'system'}
          >
            {t('runSystem')}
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
