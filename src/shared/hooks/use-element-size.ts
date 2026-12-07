import { useCallback, useState } from 'react'

/**
 * Tracks an element's rendered border-box size (padding included) via ResizeObserver, so
 * backgrounds drawn to fill the element match its full footprint. Use the returned callback as a `ref`.
 */
export function useElementSize<T extends HTMLElement>() {
  const [size, setSize] = useState({ width: 0, height: 0 })

  const ref = useCallback((node: T | null) => {
    if (!node) return
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return
      const box = entry.borderBoxSize?.[0]
      const width = box ? box.inlineSize : node.offsetWidth
      const height = box ? box.blockSize : node.offsetHeight
      setSize((prev) => (prev.width === width && prev.height === height ? prev : { width, height }))
    })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return [ref, size] as const
}
