import { TranslateIcon } from '@hugeicons/core-free-icons'
import { Tooltip } from 'radix-ui'

import { PageHeader } from '@/layouts/page-header'
import { Icon } from '@/shared/ui/icon'

/** Member top bar: page title + language switch (English UI is not available yet). */
export function MemberPageHeader({ title }: { title: string }) {
  return (
    <PageHeader
      title={title}
      actions={
        <Tooltip.Root>
          <Tooltip.Trigger asChild>
            <button
              type="button"
              aria-disabled
              aria-label="تغيير اللغة"
              className="flex size-10 cursor-not-allowed items-center justify-center rounded-full border border-line bg-surface text-ink"
            >
              <Icon icon={TranslateIcon} size={24} />
            </button>
          </Tooltip.Trigger>
          <Tooltip.Portal>
            <Tooltip.Content
              sideOffset={6}
              className="rounded-lg bg-inverse px-3 py-1.5 text-caption text-white"
            >
              اللغة الإنجليزية قريباً
            </Tooltip.Content>
          </Tooltip.Portal>
        </Tooltip.Root>
      }
    />
  )
}
