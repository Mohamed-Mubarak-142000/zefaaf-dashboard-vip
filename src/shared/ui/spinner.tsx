import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'

export function Spinner({ className }: { className?: string }) {
  const t = useTranslations('common.status')
  return (
    <output
      aria-label={t('loading')}
      className={cn(
        'inline-block size-5 animate-spin rounded-full border-2 border-current border-e-transparent',
        className,
      )}
    />
  )
}
