import { Search01Icon } from '@hugeicons/core-free-icons'
import type { ComponentProps } from 'react'

import { cn } from '@/shared/lib/cn'

import { Icon } from '../icon'

type SearchInputProps = Omit<ComponentProps<'input'>, 'type'>

/** Pill search box (top bar and list toolbars). Icon is mirrored as in Figma. */
export function SearchInput({ className, placeholder = 'ابحث', ...props }: SearchInputProps) {
  return (
    <label
      className={cn(
        'flex items-center gap-3 rounded-full border border-line bg-surface p-3 text-heading text-ink focus-within:border-brand',
        className,
      )}
    >
      <Icon icon={Search01Icon} size={16} mirrored className="text-ink-muted" />
      <input
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-ink-muted"
        {...props}
      />
    </label>
  )
}
