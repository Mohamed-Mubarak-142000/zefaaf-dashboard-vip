import { ArrowRight01Icon, Logout01Icon, SquareLock02Icon, TranslateIcon } from '@hugeicons/core-free-icons'
import { NavLink, useNavigate } from 'react-router'
import { useTranslations } from 'use-intl'

import logoUrl from '@/assets/images/logo.svg'
import { paths } from '@/app/router/paths'
import { LanguageSwitcher, localeNames, useLocaleSwitch } from '@/shared/i18n'
import { cn } from '@/shared/lib/cn'
import { useSessionStore } from '@/shared/session/session-store'
import { Avatar } from '@/shared/ui/avatar'
import { Tag } from '@/shared/ui/badge'
import { Icon } from '@/shared/ui/icon'

import type { NavItem } from './nav-config'
import { useUiStore } from './ui-store'

interface SidebarProps {
  items: readonly NavItem[]
  counters?: Partial<Record<NonNullable<NavItem['counter']>, number>>
  /** Member sidebar has no user card in Figma. */
  showUser?: boolean
  /**
   * `rail`: the sticky, collapsible desktop column. `drawer`: full-height content of the mobile
   * navigation drawer (never collapsed, no collapse toggle).
   */
  variant?: 'rail' | 'drawer'
}

export function Sidebar({ items, counters, showUser = true, variant = 'rail' }: SidebarProps) {
  const t = useTranslations()
  const { locale } = useLocaleSwitch()
  const drawer = variant === 'drawer'
  const collapsed = useUiStore((s) => s.sidebarCollapsed) && !drawer
  const toggle = useUiStore((s) => s.toggleSidebar)
  const user = useSessionStore((s) => s.user)
  const signOut = useSessionStore((s) => s.signOut)
  const navigate = useNavigate()

  return (
    <aside
      className={cn(
        'flex shrink-0 flex-col justify-between overflow-y-auto bg-surface px-4 py-6',
        drawer
          ? 'h-full w-full'
          : cn(
              'sticky top-6 h-[calc(100dvh-3rem)] rounded-panel transition-[width] duration-200',
              // Expanded: Figma's 248px, growing to fit longer labels (other languages) up to 20rem.
              collapsed ? 'w-[5.5rem]' : 'w-max max-w-[20rem] min-w-sidebar',
            ),
      )}
    >
      <div className="flex flex-col gap-6">
        {/* Brand row */}
        <div className={cn('flex items-center justify-between gap-4', collapsed && 'flex-col')}>
          <div className="flex min-w-0 items-center gap-4">
            <img
              src={logoUrl}
              alt={t('common.brand')}
              width={33}
              height={43.56}
              className="h-auto w-[2.0625rem]"
            />
            {collapsed ? null : (
              <p className="truncate text-heading leading-normal whitespace-nowrap text-ink">
                {t('common.supportPanel')}
              </p>
            )}
          </div>
          {drawer ? null : (
            <button
              type="button"
              onClick={toggle}
              aria-label={collapsed ? t('nav.expand') : t('nav.collapse')}
              aria-expanded={!collapsed}
              className="flex size-8 cursor-pointer items-center justify-center rounded-lg bg-brand-soft p-1 text-brand"
            >
              <Icon icon={ArrowRight01Icon} size={20} mirrored className={cn(!collapsed && 'rotate-180')} />
            </button>
          )}
        </div>

        <hr className="border-line" />

        <nav aria-label={t('nav.menu')} className="flex flex-col gap-3">
          {collapsed ? null : <p className="text-body text-ink-label">{t('nav.menu')}</p>}
          <ul className="flex flex-col gap-1.5">
            {items.map((item) => (
              <li key={item.to}>
                <SidebarLink
                  item={item}
                  collapsed={collapsed}
                  count={item.counter ? counters?.[item.counter] : undefined}
                />
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="flex flex-col gap-6">
        {showUser && user ? (
          <>
            <hr className="border-line" />
            <div className="flex items-center gap-2">
              <Avatar name={user.name} tone="gradient" />
              {collapsed ? null : (
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="truncate text-body text-ink">{user.name}</p>
                  <p className="truncate text-caption text-ink-muted">{user.email}</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <hr className="border-line" />
        )}
        <LanguageSwitcher side={collapsed ? 'left' : 'top'} align="start">
          <button
            type="button"
            aria-label={t('common.language.change')}
            className="flex cursor-pointer items-center gap-3 px-3 text-body text-ink-muted hover:text-ink"
          >
            <Icon icon={TranslateIcon} size={18} />
            {collapsed ? null : <span lang={locale}>{localeNames[locale]}</span>}
          </button>
        </LanguageSwitcher>
        <button
          type="button"
          onClick={() => {
            signOut()
            navigate(paths.root)
          }}
          className="flex cursor-pointer items-center gap-3 px-3 text-body text-ink-muted hover:text-ink"
        >
          <Icon icon={Logout01Icon} size={18} />
          {collapsed ? <span className="sr-only">{t('nav.signOut')}</span> : t('nav.signOut')}
        </button>
      </div>
    </aside>
  )
}

function SidebarLink({ item, collapsed, count }: { item: NavItem; collapsed: boolean; count?: number }) {
  const t = useTranslations('nav')
  const text = t(item.labelKey)
  const label = collapsed ? (
    <span className="sr-only">{text}</span>
  ) : (
    <span className="truncate whitespace-nowrap">{text}</span>
  )

  if (item.locked) {
    return (
      <span
        aria-disabled
        title={t('lockedHint')}
        className="flex cursor-not-allowed items-center justify-between gap-3 p-3 text-body text-ink-muted"
      >
        <span className="flex min-w-0 items-center gap-3">
          <Icon icon={item.icon} size={18} />
          {label}
        </span>
        {collapsed ? null : <Icon icon={SquareLock02Icon} size={18} className="text-ink-lock" />}
      </span>
    )
  }

  return (
    <NavLink
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        cn(
          'flex items-center justify-between gap-3 rounded-full p-3 text-body leading-normal transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
          isActive ? 'bg-inverse text-white' : 'text-ink-muted hover:bg-surface-muted hover:text-ink',
          collapsed && 'justify-center',
        )
      }
    >
      <span className="flex min-w-0 items-center gap-3">
        <Icon icon={item.icon} size={18} />
        {label}
      </span>
      {collapsed ? null : count !== undefined ? (
        <Tag tone="counter" size="md">
          {count}
        </Tag>
      ) : item.attention ? (
        <span aria-label={t('attention')} className="size-4 rounded-full bg-brand" />
      ) : null}
    </NavLink>
  )
}
