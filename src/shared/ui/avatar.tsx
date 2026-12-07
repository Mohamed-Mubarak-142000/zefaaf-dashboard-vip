import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/shared/lib/cn'
import { initialOf } from '@/shared/lib/format'

const avatarVariants = cva(
  'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full text-ink',
  {
    variants: {
      size: {
        xs: 'size-[1.8125rem] text-subtitle',
        md: 'size-14 text-subtitle',
        lg: 'size-[3.75rem] text-subtitle',
      },
      tone: {
        soft: 'bg-brand-soft',
        /** Pink → magenta gradient used for the signed-in user and client header. */
        gradient: 'bg-[linear-gradient(162.74deg,#faecf5_1.57%,#eddbe8_50.42%,#cc2ba1_98.55%)]',
      },
    },
    defaultVariants: { size: 'md', tone: 'soft' },
  },
)

type AvatarProps = VariantProps<typeof avatarVariants> & {
  name: string
  src?: string | null
  className?: string
}

/** Photo avatar with a first-letter fallback. */
export function Avatar({ name, src, size, tone, className }: AvatarProps) {
  return (
    <span className={cn(avatarVariants({ size, tone }), className)}>
      {src ? (
        <img src={src} alt={name} className="size-full object-cover" />
      ) : (
        <span aria-hidden>{initialOf(name)}</span>
      )}
      {src ? null : <span className="sr-only">{name}</span>}
    </span>
  )
}
