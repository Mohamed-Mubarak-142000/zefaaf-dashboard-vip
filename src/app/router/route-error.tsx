import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { useTranslations } from 'use-intl'

import { Button } from '@/shared/ui/button'
import { EmptyState } from '@/shared/ui/empty-state'

import { paths } from './paths'

export function RouteError({ notFound }: { notFound?: boolean }) {
  const t = useTranslations('common')
  const error = useRouteError()
  const is404 = notFound || (isRouteErrorResponse(error) && error.status === 404)

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-canvas p-6">
      <EmptyState message={is404 ? t('errors.notFound') : t('errors.pageLoad')} />
      <Button asChild>
        <Link to={paths.root}>{t('actions.backHome')}</Link>
      </Button>
    </div>
  )
}
