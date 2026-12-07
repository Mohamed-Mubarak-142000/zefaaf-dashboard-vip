import { Cancel01Icon, Menu01Icon } from '@hugeicons/core-free-icons'
import { useQuery } from '@tanstack/react-query'
import { Dialog } from 'radix-ui'
import { Suspense, useState, type MouseEvent, type ReactNode } from 'react'
import { Outlet } from 'react-router'
import { useTranslations } from 'use-intl'

import logoUrl from '@/assets/images/logo.svg'
import { navCountersQuery } from '@/features/dashboard/api'
import { Icon } from '@/shared/ui/icon'
import { Spinner } from '@/shared/ui/spinner'

import { memberNav, supportNav } from './nav-config'
import { Sidebar } from './sidebar'

/**
 * Responsive shell.
 * - lg and up (≥1024px): Figma layout — sticky sidebar column beside the page.
 * - below lg: a slim top bar with a menu button; the same sidebar opens as a drawer from the
 *   start edge (right in RTL, left in LTR).
 */
function Shell({ renderSidebar }: { renderSidebar: (variant: 'rail' | 'drawer') => ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col gap-3 bg-canvas p-3 sm:gap-4 sm:p-4 lg:flex-row lg:gap-5 lg:p-6">
      <div className="hidden lg:flex">{renderSidebar('rail')}</div>
      <MobileTopBar>{renderSidebar('drawer')}</MobileTopBar>
      <main className="flex min-w-0 flex-1 flex-col gap-4">
        <Suspense fallback={<PageFallback />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}

function MobileTopBar({ children }: { children: ReactNode }) {
  const t = useTranslations()
  const [open, setOpen] = useState(false)

  // Following any link inside the drawer closes it.
  const closeOnLink = (event: MouseEvent) => {
    if (event.target instanceof Element && event.target.closest('a[href]')) setOpen(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <header className="flex items-center justify-between rounded-panel bg-surface px-3 py-2 lg:hidden">
        <div className="flex items-center gap-3">
          <img src={logoUrl} alt={t('common.brand')} width={33} height={43.56} className="h-auto w-6" />
          <p className="text-heading text-ink">{t('common.supportPanel')}</p>
        </div>
        <Dialog.Trigger
          aria-label={t('nav.menu')}
          className="flex size-10 cursor-pointer items-center justify-center rounded-lg bg-brand-soft text-brand outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <Icon icon={Menu01Icon} size={22} />
        </Dialog.Trigger>
      </header>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 lg:hidden" />
        <Dialog.Content
          aria-describedby={undefined}
          onClickCapture={closeOnLink}
          className="fixed inset-y-0 start-0 z-50 flex w-[min(18rem,85vw)] flex-col bg-surface shadow-xl outline-none lg:hidden"
        >
          <Dialog.Title className="sr-only">{t('nav.menu')}</Dialog.Title>
          <Dialog.Close
            aria-label={t('common.actions.close')}
            className="absolute end-3 top-3 z-10 flex size-8 cursor-pointer items-center justify-center rounded-lg text-ink-muted outline-none hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-brand/40"
          >
            <Icon icon={Cancel01Icon} size={18} />
          </Dialog.Close>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function PageFallback() {
  return (
    <div className="flex flex-1 items-center justify-center text-brand">
      <Spinner className="size-8" />
    </div>
  )
}

export function SupportLayout() {
  const { data: counters } = useQuery(navCountersQuery())
  return (
    <Shell
      renderSidebar={(variant) => <Sidebar items={supportNav} counters={counters} variant={variant} />}
    />
  )
}

export function MemberLayout() {
  return (
    <Shell renderSidebar={(variant) => <Sidebar items={memberNav} showUser={false} variant={variant} />} />
  )
}
