import type { ReactNode } from 'react'

/**
 * Page title (start) with an optional action area (end) — Figma's top bar row.
 * On narrow screens the actions wrap below the title and take the full width.
 */
export function PageHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-3">
      <h1 className="text-heading leading-normal text-ink">{title}</h1>
      {actions ? <div className="flex justify-end gap-3 max-sm:basis-full">{actions}</div> : null}
    </div>
  )
}
