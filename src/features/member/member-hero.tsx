import type { ReactNode } from 'react'

import heroArt from '@/assets/images/member-hero.svg'

interface MemberHeroProps {
  title: string
  children: ReactNode
  action?: ReactNode
}

/** Lavender banner with the "thinking man" illustration (member home & subscription). */
export function MemberHero({ title, children, action }: MemberHeroProps) {
  return (
    <section className="relative flex min-h-[200px] items-center overflow-hidden rounded-card bg-tone-lavender px-6 py-8 lg:ps-6 lg:pe-[385px]">
      <div className="relative z-10 flex max-w-[700px] flex-col items-start gap-4">
        <h2 className="text-subtitle leading-normal font-medium text-ink">{title}</h2>
        <div className="flex flex-col gap-4 text-subtitle leading-[30px] text-ink-muted">{children}</div>
        {action}
      </div>
      <img
        src={heroArt}
        alt=""
        width={238}
        height={237}
        className="pointer-events-none absolute end-10 bottom-0 hidden lg:block"
      />
    </section>
  )
}
