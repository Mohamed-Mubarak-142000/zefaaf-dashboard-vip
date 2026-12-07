import type { RowData } from '@tanstack/react-table'
import { useState, type ReactNode } from 'react'

import { DEFAULT_PAGE_SIZE, type Paginated } from '@/shared/api/types'

import { DataTable, type DataTableColumn } from './data-table'
import { Pagination } from './pagination'

interface TableCardProps<T extends RowData> {
  columns: readonly DataTableColumn<T>[]
  data: Paginated<T> | undefined
  isLoading?: boolean
  /** Placeholder rows while loading; defaults to a full page so the card keeps its height. */
  skeletonRows?: number
  onPageChange: (page: number) => void
  empty: ReactNode
  getRowId?: (row: T) => string
  isRowHighlighted?: (row: T) => boolean
  className?: string
}

const EMPTY: never[] = []

/** Server-paginated table with the Figma pagination bar and zoom control. */
export function TableCard<T extends RowData>({
  columns,
  data,
  isLoading,
  skeletonRows = DEFAULT_PAGE_SIZE,
  onPageChange,
  empty,
  getRowId,
  isRowHighlighted,
  className,
}: TableCardProps<T>) {
  const [zoom, setZoom] = useState(100)
  const pageCount = data ? Math.ceil(data.total / data.pageSize) : 0

  return (
    <div style={{ zoom: zoom / 100 }} className={className}>
      <DataTable
        columns={columns}
        data={data?.items ?? EMPTY}
        isLoading={isLoading}
        skeletonRows={skeletonRows}
        getRowId={getRowId}
        isRowHighlighted={isRowHighlighted}
        empty={empty}
        footer={
          pageCount > 0 ? (
            <Pagination
              page={data?.page ?? 1}
              pageCount={pageCount}
              onPageChange={onPageChange}
              zoom={{ value: zoom, onChange: setZoom }}
            />
          ) : null
        }
      />
    </div>
  )
}
