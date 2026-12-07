import { TranslateIcon } from '@hugeicons/core-free-icons'
import { useTranslations } from 'use-intl'

import { PageHeader } from '@/layouts/page-header'
import { LanguageSwitcher } from '@/shared/i18n'
import { Icon } from '@/shared/ui/icon'

/** Member top bar: page title + the translate button from Figma, which opens the language menu. */
export function MemberPageHeader({ title }: { title: string }) {
  const t = useTranslations('common.language')
  return (
    <PageHeader
      title={title}
      actions={
        <LanguageSwitcher>
          <button
            type="button"
            aria-label={t('change')}
            className="flex size-10 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-ink transition-colors outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <Icon icon={TranslateIcon} size={24} />
          </button>
        </LanguageSwitcher>
      }
    />
  )
}
