import { CancelCircleIcon, CheckmarkCircle02Icon } from '@hugeicons/core-free-icons'
import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/icon'

import type { ChangeDecision } from './api'

interface DecisionControlProps {
  /** Decision already saved on the server — read-only. */
  saved: ChangeDecision | null
  /** Unsaved local decision. */
  draft: ChangeDecision | undefined
  onChange: (decision: ChangeDecision | undefined) => void
  size?: 'sm' | 'md'
  label: string
}

/**
 * Accept / reject pair that collapses into a result chip ("Accepted" / "Rejected").
 * Accept comes first in DOM order, so it leads in the reading direction (right in RTL, left in LTR).
 */
export function DecisionControl({ saved, draft, onChange, size = 'sm', label }: DecisionControlProps) {
  const t = useTranslations('editRequests.decision')
  const decision = saved ?? draft

  if (decision) {
    const accepted = decision === 'accepted'
    const chip = (
      <span
        className={cn(
          'inline-flex h-[1.375rem] items-center gap-1.5 rounded-full px-2 text-caption',
          accepted
            ? 'bg-decided-accept-soft text-decided-accept'
            : 'bg-decided-reject-soft text-decided-reject',
        )}
      >
        {accepted ? t('accepted') : t('rejected')}
        <Icon icon={accepted ? CheckmarkCircle02Icon : CancelCircleIcon} size={18} />
      </span>
    )
    // An unsaved decision can be undone by clicking its chip.
    return saved ? (
      chip
    ) : (
      <button
        type="button"
        onClick={() => onChange(undefined)}
        aria-label={t('undoItem', { label })}
        className="cursor-pointer"
      >
        {chip}
      </button>
    )
  }

  const base = cn(
    'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full text-caption text-white',
    size === 'sm' ? 'px-2 py-1' : 'h-8 px-4',
  )

  return (
    <div className={cn('flex gap-1', size === 'md' ? 'w-[11.5rem] gap-3' : 'w-full')}>
      <button
        type="button"
        aria-label={t('acceptItem', { label })}
        onClick={() => onChange('accepted')}
        className={cn(base, 'bg-decide-accept')}
      >
        {t('accept')}
        <Icon icon={CheckmarkCircle02Icon} size={18} />
      </button>
      <button
        type="button"
        aria-label={t('rejectItem', { label })}
        onClick={() => onChange('rejected')}
        className={cn(base, 'bg-decide-reject')}
      >
        {t('reject')}
        <Icon icon={CancelCircleIcon} size={18} />
      </button>
    </div>
  )
}
