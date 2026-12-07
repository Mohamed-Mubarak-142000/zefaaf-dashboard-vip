import { paths } from '@/app/router/paths'
import { countryOptions, labelOf } from '@/shared/config/lookups'
import { formatDate } from '@/shared/lib/format'
import { StatusBadge } from '@/shared/ui/badge'
import { columnHelperFor } from '@/shared/ui/data-table'
import { ViewLink } from '@/shared/ui/view-button'

import { identityStatusMeta, serviceStatusLabel, type ClientSummary } from '../model'

const col = columnHelperFor<ClientSummary>()

export const clientColumns = col.columns([
  col.accessor('name', { header: 'اسم المستخدم', meta: { cellClassName: 'whitespace-nowrap' } }),
  col.display({
    id: 'contact',
    header: 'التواصل',
    cell: ({ row }) => (
      <div className="flex flex-col text-caption" dir="ltr">
        <bdi className="text-end">{row.original.email}</bdi>
        <bdi className="text-end">
          {row.original.dialCode} {row.original.phone}
        </bdi>
      </div>
    ),
  }),
  col.accessor('country', { header: 'الدولة', cell: (info) => labelOf(countryOptions, info.getValue()) }),
  col.accessor('identityStatus', {
    header: 'الهوية',
    cell: (info) => {
      const meta = identityStatusMeta[info.getValue()]
      return <StatusBadge tone={meta.tone}>{meta.label}</StatusBadge>
    },
  }),
  col.accessor('serviceStatus', { header: 'الخدمة', cell: (info) => serviceStatusLabel[info.getValue()] }),
  col.accessor('createdAt', { header: 'تاريخ الإنشاء', cell: (info) => formatDate(info.getValue()) }),
  col.display({
    id: 'actions',
    header: 'الإجراءات',
    meta: { headerClassName: 'w-[138px]' },
    cell: ({ row }) => <ViewLink to={paths.support.client(row.original.id)} />,
  }),
])
