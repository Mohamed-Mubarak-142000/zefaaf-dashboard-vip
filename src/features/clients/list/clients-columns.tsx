import { useMemo } from 'react'
import { useTranslations } from 'use-intl'

import { paths } from '@/app/router/paths'
import { useLookups } from '@/shared/config/lookups'
import { useFormat, type Formatters } from '@/shared/i18n'
import { StatusBadge } from '@/shared/ui/badge'
import { columnHelperFor } from '@/shared/ui/data-table'
import { ViewLink } from '@/shared/ui/view-button'

import { identityStatusTone, type ClientSummary } from '../model'

const col = columnHelperFor<ClientSummary>()

type Translator = ReturnType<typeof useTranslations<never>>
type Lookups = ReturnType<typeof useLookups>

function buildClientColumns(t: Translator, format: Formatters, lookups: Lookups) {
  return col.columns([
    col.accessor('name', {
      header: t('clients.list.columns.name'),
      meta: { cellClassName: 'whitespace-nowrap' },
    }),
    col.display({
      id: 'contact',
      header: t('clients.list.columns.contact'),
      // Contact details are always LTR; each line hugs the start edge of the cell.
      cell: ({ row }) => (
        <div className="flex flex-col items-start text-caption">
          <bdi dir="ltr">{row.original.email}</bdi>
          <bdi dir="ltr">
            {row.original.dialCode} {row.original.phone}
          </bdi>
        </div>
      ),
    }),
    col.accessor('country', {
      header: t('clients.list.columns.country'),
      cell: (info) => lookups.countryName(info.getValue()),
    }),
    col.accessor('identityStatus', {
      header: t('clients.list.columns.identity'),
      cell: (info) => {
        const status = info.getValue()
        return (
          <StatusBadge tone={identityStatusTone[status]}>{t(`lookups.identityStatus.${status}`)}</StatusBadge>
        )
      },
    }),
    col.accessor('serviceStatus', {
      header: t('clients.list.columns.service'),
      cell: (info) => t(`lookups.serviceStatus.${info.getValue()}`),
    }),
    col.accessor('createdAt', {
      header: t('clients.list.columns.createdAt'),
      cell: (info) => format.date(info.getValue()),
    }),
    col.display({
      id: 'actions',
      header: t('clients.list.columns.actions'),
      meta: { headerClassName: 'w-[8.625rem]' },
      cell: ({ row }) => <ViewLink to={paths.support.client(row.original.id)} />,
    }),
  ])
}

/** Client table columns, rebuilt when the language changes. */
export function useClientColumns() {
  const t = useTranslations()
  const format = useFormat()
  const lookups = useLookups()
  return useMemo(() => buildClientColumns(t, format, lookups), [t, format, lookups])
}
