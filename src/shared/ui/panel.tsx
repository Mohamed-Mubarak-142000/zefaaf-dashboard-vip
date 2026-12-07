import type { ComponentProps, ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

/** White rounded surface — every content block in the dashboard sits on one. */
export function Panel({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cn('rounded-card bg-surface p-4 sm:p-6', className)} {...props} />
}

interface SectionHeaderProps {
  title: ReactNode
  description?: ReactNode
  /** Rendered on the opposite (left) side of the title. */
  actions?: ReactNode
  className?: string
}

export function SectionHeader({ title, description, actions, className }: SectionHeaderProps) {
  return (
    <header className={cn('flex flex-wrap items-start justify-between gap-4', className)}>
      <div className="flex flex-col gap-0.5">
        <h2 className="text-heading text-ink">{title}</h2>
        {description ? <p className="text-caption text-ink-subtle">{description}</p> : null}
      </div>
      {actions}
    </header>
  )
}

/** Brand-colored sub-heading inside forms (بيانات التواصل، الموقع والجنس…). */
export function FormSectionTitle({ children }: { children: ReactNode }) {
  return <h3 className="text-heading text-brand">{children}</h3>
}
