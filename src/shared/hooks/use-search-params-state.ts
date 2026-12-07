import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { z } from 'zod'

/**
 * Typed, validated URL search-param state. Filters and the current page live in the URL so
 * lists are shareable and survive reloads. Invalid values fall back to the schema defaults.
 *
 * Changing any key other than `page` resets `page` to 1.
 */
export function useSearchParamsState<S extends z.ZodObject>(schema: S) {
  const [searchParams, setSearchParams] = useSearchParams()

  const state = useMemo(() => {
    const raw = Object.fromEntries(searchParams.entries())
    const parsed = schema.safeParse(raw)
    return (parsed.success ? parsed.data : schema.parse({})) as z.infer<S>
  }, [schema, searchParams])

  const setState = useCallback(
    (patch: Partial<z.infer<S>>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined || value === null || value === '') next.delete(key)
            else next.set(key, String(value))
          }
          if (!('page' in patch)) next.delete('page')
          return next
        },
        { replace: true },
      )
    },
    [setSearchParams],
  )

  return [state, setState] as const
}
