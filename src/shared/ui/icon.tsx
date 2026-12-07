import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react'
import type { ComponentProps } from 'react'

import { cn } from '@/shared/lib/cn'

export type IconSvg = IconSvgElement

type IconProps = Omit<ComponentProps<typeof HugeiconsIcon>, 'size'> & {
  /** Pixel size; Figma uses 10, 16, 18, 20 and 24. */
  size?: number
  /**
   * Mirror horizontally in right-to-left languages only. Use for direction-bearing icons:
   * write the icon as it should look in LTR (e.g. ArrowRight for "next") and set `mirrored`.
   */
  mirrored?: boolean
}

/** Single entry point for icons. All icons come from the Hugeicons stroke-rounded set used in Figma. */
export function Icon({ size = 24, strokeWidth = 1.5, mirrored, className, ...props }: IconProps) {
  return (
    <HugeiconsIcon
      aria-hidden
      size={size}
      // Sized in rem so icons scale with the UI's root font size (Figma px / 16).
      style={{ width: `${size / 16}rem`, height: `${size / 16}rem`, ...props.style }}
      strokeWidth={strokeWidth}
      className={cn('shrink-0', mirrored && 'rtl:-scale-x-100', className)}
      {...props}
    />
  )
}
