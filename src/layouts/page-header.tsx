import type { ReactNode } from 'react'

/** Page title (start/right) with an optional action area (end/left) — Figma's top bar row. */
export function PageHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <div className="flex min-h-12 items-center justify-between gap-4">
      <h1 className="text-heading leading-normal text-ink">{title}</h1>
      {actions}
    </div>
  )
}
