import { Tick02Icon } from '@hugeicons/core-free-icons'
import { DropdownMenu } from 'radix-ui'
import type { ReactElement } from 'react'
import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'
import { Icon } from '@/shared/ui/icon'

import { isLocale, localeNames, locales } from './config'
import { useLocaleSwitch } from './i18n-provider'

interface LanguageSwitcherProps {
  /** The trigger element (rendered with `asChild`), e.g. an icon button. */
  children: ReactElement
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
}

/** Language menu: every language the Zefaaf website ships, each written in itself. */
export function LanguageSwitcher({ children, side = 'bottom', align = 'end' }: LanguageSwitcherProps) {
  const t = useTranslations('common.language')
  const { locale, setLocale } = useLocaleSwitch()

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          side={side}
          align={align}
          sideOffset={8}
          collisionPadding={16}
          className="z-50 max-h-[min(26.25rem,var(--radix-dropdown-menu-content-available-height))] w-56 overflow-y-auto rounded-panel border border-line bg-surface p-1.5 shadow-xs"
        >
          <DropdownMenu.Label className="px-3 py-2 text-caption text-ink-muted">
            {t('label')}
          </DropdownMenu.Label>
          <DropdownMenu.RadioGroup
            value={locale}
            onValueChange={(value) => {
              if (isLocale(value)) setLocale(value)
            }}
          >
            {locales.map((code) => (
              <DropdownMenu.RadioItem
                key={code}
                value={code}
                lang={code}
                className={cn(
                  'flex cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-body text-ink outline-none',
                  'data-highlighted:bg-surface-muted data-[state=checked]:text-brand',
                )}
              >
                {localeNames[code]}
                <DropdownMenu.ItemIndicator>
                  <Icon icon={Tick02Icon} size={16} />
                </DropdownMenu.ItemIndicator>
              </DropdownMenu.RadioItem>
            ))}
          </DropdownMenu.RadioGroup>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  )
}
