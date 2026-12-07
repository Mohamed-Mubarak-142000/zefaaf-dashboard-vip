import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import type { ComponentProps } from 'react'

import { cn } from '@/shared/lib/cn'

export type IconSvg = IconSvgElement

type IconProps = Omit<ComponentProps<typeof HugeiconsIcon>, 'size'> & {
  /** Pixel size; Figma uses 10, 16, 18, 20 and 24. */
  size?: number
  /** Mirror horizontally — Figma flips some icons (e.g. search) for RTL. */
  mirrored?: boolean
}

/** Single entry point for icons. All icons come from the Hugeicons stroke-rounded set used in Figma. */
export function Icon({ size = 24, strokeWidth = 1.5, mirrored, className, ...props }: IconProps) {
  return (
    <HugeiconsIcon
      aria-hidden
      size={size}
      strokeWidth={strokeWidth}
      className={cn('shrink-0', mirrored && '-scale-x-100', className)}
      {...props}
    />
  )
}
