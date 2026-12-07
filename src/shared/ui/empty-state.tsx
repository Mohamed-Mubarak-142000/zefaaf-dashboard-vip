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
      <div className="relative h-[15.4375rem] w-[20.375rem] overflow-hidden">
        <img
          src={emptyStateArt}
          alt=""
          width={326}
          height={326}
          className="absolute -top-[2.9375rem] left-0 h-auto w-full max-w-none"
        />
      </div>
      <p className="text-center text-heading text-ink">{message}</p>
    </div>
  )
}
