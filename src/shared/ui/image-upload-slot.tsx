import { ArrowReloadHorizontalIcon, ImageAdd02Icon } from '@hugeicons/core-free-icons'
import { useId, useRef } from 'react'
import { toast } from 'sonner'
import { useTranslations } from 'use-intl'

import { cn } from '@/shared/lib/cn'

import { Icon } from './icon'

export const ACCEPTED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024

interface ImageUploadSlotProps {
  label: string
  /** Current image (existing URL or local preview). */
  src: string | null
  onSelect: (file: File) => void
  disabled?: boolean
  className?: string
}

/** Dashed drop-zone that becomes an image preview with a "replace" badge once filled. */
export function ImageUploadSlot({ label, src, onSelect, disabled, className }: ImageUploadSlotProps) {
  const t = useTranslations('common')
  const inputId = useId()
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFile = (file: File | undefined) => {
    if (!file) return
    if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      toast.error(t('upload.unsupportedType'))
      return
    }
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error(t('upload.tooLarge', { max: MAX_IMAGE_BYTES / 1024 / 1024 }))
      return
    }
    onSelect(file)
  }

  return (
    <div
      className={cn(
        'relative flex h-[13.25rem] items-center justify-center overflow-hidden rounded-panel',
        src ? 'border-2 border-brand' : 'border border-dashed border-brand',
        className,
      )}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault()
        if (!disabled) handleFile(event.dataTransfer.files[0])
      }}
    >
      {src ? <img src={src} alt={label} className="absolute inset-0 size-full object-cover" /> : null}

      <span className="absolute start-2 top-2 z-10 rounded-full bg-tag px-2 py-1 text-label text-ink-subtle">
        {label}
      </span>

      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={ACCEPTED_IMAGE_TYPES.join(',')}
        className="sr-only"
        disabled={disabled}
        onChange={(event) => {
          handleFile(event.target.files?.[0])
          event.target.value = ''
        }}
      />

      {src ? (
        <label
          htmlFor={inputId}
          aria-label={t('actions.replaceItem', { label })}
          className="absolute end-2 top-2 z-10 flex size-8 cursor-pointer items-center justify-center rounded-full bg-brand-soft text-brand"
        >
          <Icon icon={ArrowReloadHorizontalIcon} size={20} />
        </label>
      ) : (
        <label
          htmlFor={inputId}
          aria-label={t('actions.uploadItem', { label })}
          className="flex cursor-pointer items-center justify-center rounded-lg bg-brand-soft p-2 text-brand transition-colors hover:bg-brand-muted"
        >
          <Icon icon={ImageAdd02Icon} size={24} />
        </label>
      )}
    </div>
  )
}
