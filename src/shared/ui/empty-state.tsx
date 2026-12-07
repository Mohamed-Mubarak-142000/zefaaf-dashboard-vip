import emptyStateArt from '@/assets/images/empty-state.svg'
import { cn } from '@/shared/lib/cn'

interface EmptyStateProps {
  message: string
  className?: string
}

/** Illustration + caption shown wherever a list has no rows. */
export function EmptyState({ message, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-1 flex-col items-center justify-center py-10', className)}>
      {/* Figma crops the 326×326 artwork to a 326×247 window, 47px from the top. */}
      <div className="relative h-[247px] w-[326px] overflow-hidden">
        <img
          src={emptyStateArt}
          alt=""
          width={326}
          height={326}
          className="absolute -top-[47px] left-0 max-w-none"
        />
      </div>
      <p className="text-center text-heading text-ink">{message}</p>
    </div>
  )
}
