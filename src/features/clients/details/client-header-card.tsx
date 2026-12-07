import { Call02Icon, Copy01Icon, Mail01Icon, ViewIcon } from '@hugeicons/core-free-icons'
import { useState } from 'react'
import { toast } from 'sonner'

import { genderOptions, labelOf } from '@/shared/config/lookups'
import { Avatar } from '@/shared/ui/avatar'
import { Tag } from '@/shared/ui/badge'
import { Button } from '@/shared/ui/button'
import { Icon } from '@/shared/ui/icon'
import { Panel } from '@/shared/ui/panel'

import { photoVisibilityLabel, serviceStatusLabel, type ClientProfile } from '../model'
import { CredentialsDialog } from './credentials-dialog'

export function ClientHeaderCard({ client }: { client: ClientProfile }) {
  const [credentialsOpen, setCredentialsOpen] = useState(false)

  const copyEmail = async () => {
    await navigator.clipboard.writeText(client.email)
    toast.success('تم نسخ البريد الإلكتروني')
  }

  return (
    <Panel className="flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Avatar name={client.name} size="xs" tone="gradient" />
          <p className="text-body text-ink">{client.name}</p>
        </div>
        <Button variant="outline" size="sm" className="text-caption" onClick={() => setCredentialsOpen(true)}>
          عرض كلمة المرور
          <Icon icon={ViewIcon} size={24} />
        </Button>
      </div>

      <ul className="flex flex-wrap items-center gap-3">
        <li className="flex items-center gap-3 rounded-full bg-brand-soft px-3 py-2 text-body text-ink">
          <Icon icon={Mail01Icon} size={24} />
          <bdi>{client.email}</bdi>
          <button
            type="button"
            onClick={copyEmail}
            aria-label="نسخ البريد الإلكتروني"
            className="ms-6 cursor-pointer text-ink hover:text-brand"
          >
            <Icon icon={Copy01Icon} size={24} />
          </button>
        </li>
        <li>
          <Tag tone="soft" size="lg" icon={Call02Icon} className="gap-3">
            <bdi dir="ltr">{client.phone}</bdi>
          </Tag>
        </li>
        <li>
          <Tag tone="neutral" size="lg">
            {labelOf(genderOptions, client.gender)}
          </Tag>
        </li>
        <li>
          <Tag tone="neutral" size="lg">
            {client.documentsSubmitted ? 'تم التقديم' : 'لم يُقدَّم'}
          </Tag>
        </li>
        <li>
          <Tag tone="neutral" size="lg">
            {serviceStatusLabel[client.serviceStatus]}
          </Tag>
        </li>
        <li>
          <Tag tone="neutral" size="lg">
            {photoVisibilityLabel[client.photoVisibility]}
          </Tag>
        </li>
      </ul>

      <CredentialsDialog clientId={client.id} open={credentialsOpen} onOpenChange={setCredentialsOpen} />
    </Panel>
  )
}
