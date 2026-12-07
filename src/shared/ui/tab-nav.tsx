import { NavLink } from 'react-router'

import { cn } from '@/shared/lib/cn'

export interface TabNavItem {
  to: string
  label: string
}

/** Route-driven pill tabs — each tab is a URL so it can be linked to and survives reloads. */
export function TabNav({ items, className }: { items: readonly TabNavItem[]; className?: string }) {
  return (
    <nav className={cn('flex w-fit flex-wrap gap-2 rounded-full bg-surface p-2', className)}>
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          className={({ isActive }) =>
            cn(
              'rounded-full px-3 py-1.5 text-body leading-normal whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-brand/40',
              isActive ? 'bg-accent text-white' : 'text-ink hover:bg-surface-muted',
            )
          }
        >
          {item.label}
        </NavLink>
      ))}
    </nav>
  )
}
