import { ArrowUpLeft01Icon } from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'
import { Link } from 'react-router'

import { Avatar } from './avatar'
import { Icon } from './icon'

interface PersonRowProps {
  name: string
  meta: ReactNode
  to: string
  photoUrl?: string | null
}

/** Rounded list row: avatar, name, one meta line, and an outlined arrow link (dashboard lists). */
export function PersonRow({ name, meta, to, photoUrl }: PersonRowProps) {
  return (
    <div className="flex items-center justify-between rounded-[61px] border border-line px-4 py-2.5">
      <div className="flex items-center gap-4">
        <Avatar name={name} src={photoUrl} />
        <div className="flex flex-col gap-2">
          <p className="text-body text-ink">{name}</p>
          <p className="text-caption text-ink-muted">{meta}</p>
        </div>
      </div>
      <ArrowLink to={to} label={`عرض ${name}`} />
    </div>
  )
}

/** 40px outlined circle with the up-left arrow. */
export function ArrowLink({ to, label }: { to: string; label: string }) {
  return (
    <Link
      to={to}
      aria-label={label}
      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line-strong text-ink transition-colors hover:bg-surface-muted focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none"
    >
      <Icon icon={ArrowUpLeft01Icon} size={24} />
    </Link>
  )
}
