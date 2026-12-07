import type { ReactNode } from 'react'

import heroArt from '@/assets/images/member-hero.svg'
import { Skeleton } from '@/shared/ui/skeleton'

const sectionClass =
  'relative flex min-h-[12.5rem] items-center overflow-hidden rounded-card bg-tone-lavender px-6 py-8 lg:ps-6 lg:pe-[24.0625rem]'
const contentClass = 'relative z-10 flex max-w-[43.75rem] flex-col items-start gap-4'

interface MemberHeroProps {
  title: string
  children: ReactNode
  action?: ReactNode
}

/** Lavender banner with the "thinking man" illustration (member home & subscription). */
export function MemberHero({ title, children, action }: MemberHeroProps) {
  return (
    <section className={sectionClass}>
      <div className={contentClass}>
        <h2 className="text-subtitle leading-normal font-medium text-ink">{title}</h2>
        <div className="flex flex-col gap-4 text-subtitle leading-[1.875rem] text-ink-muted">{children}</div>
        {action}
      </div>
      <img
        src={heroArt}
        alt=""
        width={238}
        height={237}
        className="pointer-events-none absolute end-10 bottom-0 hidden h-auto w-[14.875rem] lg:block"
      />
    </section>
  )
}

/** Loading placeholder with the hero's footprint: title, a paragraph and an optional action button. */
export function MemberHeroSkeleton({ withAction }: { withAction?: boolean }) {
  return (
    <div className={sectionClass}>
      <div className={`${contentClass} w-full`}>
        <Skeleton className="my-1 h-5 w-64 max-w-full bg-white/60" />
        <div className="flex w-full flex-col gap-3 py-1">
          <Skeleton className="h-4 w-full bg-white/60" />
          <Skeleton className="h-4 w-full bg-white/60" />
          <Skeleton className="h-4 w-2/3 bg-white/60" />
        </div>
        {withAction ? <Skeleton className="h-12 w-56 rounded-full bg-white/60" /> : null}
      </div>
    </div>
  )
}
