import hourglassUrl from '@/assets/images/search-hourglass.png'
import { Button } from '@/shared/ui/button'
import { Dialog, DialogBody, DialogContent } from '@/shared/ui/dialog'
import { Progress } from '@/shared/ui/progress'

import type { CandidateSearchState } from '../model'

interface SearchProgressDialogProps {
  open: boolean
  search: CandidateSearchState | undefined
  stopping: boolean
  onStop: () => void
  onClose: () => void
}

function statusText(search: CandidateSearchState | undefined) {
  if (!search || search.progress === 0) return 'جار بدء البحث'
  if (search.status === 'done') return `اكتمل البحث — وُجد ${search.found} تطابق`
  return `فُحص ${search.scanned} مرشح — وُجد ${search.found} تطابق`
}

export function SearchProgressDialog({ open, search, stopping, onStop, onClose }: SearchProgressDialogProps) {
  const done = search?.status === 'done'

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      <DialogContent size="md" title="جاري البحث" hideTitle>
        <DialogBody className="items-center gap-4 px-20 pt-0 pb-10 text-center">
          <img src={hourglassUrl} alt="" width={90} height={86} className={done ? '' : 'animate-pulse'} />
          <p className="text-subtitle text-ink" aria-live="polite">
            {done ? 'اكتمل البحث' : 'جاري البحث'}
          </p>
          <Progress value={search?.progress ?? 0} />
          <p className="text-body text-ink">{statusText(search)}</p>
          <Button className="mt-4" onClick={onStop} loading={stopping}>
            {done ? 'عرض النتائج' : 'ايقاف البحث و عرض النتائج الحالية'}
          </Button>
        </DialogBody>
      </DialogContent>
    </Dialog>
  )
}
