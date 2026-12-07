import { createContext, useContext, useId, type ReactNode } from 'react'
import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'

import type { ControlSize } from './control-styles'

interface FieldContextValue {
  id: string
  describedBy: string | undefined
  invalid: boolean
  size: ControlSize
}

const FieldContext = createContext<FieldContextValue | null>(null)

/** Controls read their id / aria wiring / density from the surrounding Field. */
export function useFieldControl() {
  return useContext(FieldContext)
}

interface FieldProps {
  label: ReactNode
  children: ReactNode
  hint?: ReactNode
  error?: string
  size?: ControlSize
  className?: string
}

/**
 * `error` is usually a key of `locales/<lang>/validation.json` (zod schemas use keys as messages),
 * translated here; any other string (e.g. a server message) is shown as is.
 */
export function Field({ label, children, hint, error: errorProp, size = 'md', className }: FieldProps) {
  const t = useTranslations('validation')
  const error = errorProp && t.has(errorProp as never) ? t(errorProp as never) : errorProp
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <FieldContext value={{ id, describedBy, invalid: Boolean(error), size }}>
      <div className={cn('flex min-w-0 flex-col', size === 'md' ? 'gap-1.5' : 'gap-2', className)}>
        <label
          htmlFor={id}
          className={cn(
            'text-ink',
            size === 'md' ? 'text-body leading-normal' : 'text-caption text-ink-label',
          )}
        >
          {label}
        </label>
        {children}
        {hint ? (
          <p id={hintId} className="text-label text-ink-subtle">
            {hint}
          </p>
        ) : null}
        {error ? (
          <p id={errorId} role="alert" className="text-caption text-danger">
            {error}
          </p>
        ) : null}
      </div>
    </FieldContext>
  )
}
