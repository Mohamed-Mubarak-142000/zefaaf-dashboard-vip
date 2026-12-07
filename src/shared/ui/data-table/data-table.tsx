import {
  createColumnHelper,
  tableFeatures,
  useTable,
  type CellData,
  type ColumnDef,
  type RowData,
  type TableFeatures,
} from '@tanstack/react-table'
import type { ReactNode } from 'react'

import { cn } from '@/shared/lib/cn'

import { Spinner } from '../spinner'

/** Core-only table: selection and pagination are owned by the feature (URL / server state). */
export const tableFeatureSet = tableFeatures({})
export type TableFeatureSet = typeof tableFeatureSet

/** Typed column helper bound to our feature set. */
export const columnHelperFor = <T extends RowData>() => createColumnHelper<TableFeatureSet, T>()

// Columns of one table hold different value types, so the value slot is left open.
// oxlint-disable-next-line typescript/no-explicit-any
export type DataTableColumn<T extends RowData> = ColumnDef<TableFeatureSet, T, any>

declare module '@tanstack/react-table' {
  // Per-column layout hints consumed by DataTable.
  // oxlint-disable-next-line typescript/no-unused-vars
  interface ColumnMeta<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
    TValue extends CellData = CellData,
  > {
    headerClassName?: string
    cellClassName?: string
  }
}

interface DataTableProps<T extends RowData> {
  columns: readonly DataTableColumn<T>[]
  data: readonly T[]
  getRowId?: (row: T) => string
  isLoading?: boolean
  /** Highlights a row (e.g. selected match results). */
  isRowHighlighted?: (row: T) => boolean
  empty?: ReactNode
  footer?: ReactNode
  className?: string
}

export function DataTable<T extends RowData>({
  columns,
  data,
  getRowId,
  isLoading,
  isRowHighlighted,
  empty,
  footer,
  className,
}: DataTableProps<T>) {
  const table = useTable({
    features: tableFeatureSet,
    columns: columns as DataTableColumn<T>[],
    data: data as T[],
    getRowId: getRowId ? (row) => getRowId(row) : undefined,
  })

  const rows = table.getRowModel().rows
  const columnCount = columns.length

  return (
    <div className={cn('overflow-hidden rounded-lg border border-line-table bg-surface', className)}>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-start">
          <thead>
            {table.getHeaderGroups().map((group) => (
              <tr key={group.id}>
                {group.headers.map((header) => (
                  <th
                    key={header.id}
                    scope="col"
                    className={cn(
                      'h-11 border-s border-b border-line-table bg-surface-muted px-4 py-3 text-start text-caption font-normal whitespace-nowrap text-ink-strong first:border-s-0',
                      header.column.columnDef.meta?.headerClassName,
                    )}
                  >
                    {header.isPlaceholder ? null : <table.FlexRender header={header} />}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody>
            {isLoading ? (
              <tr>
                <td colSpan={columnCount} className="h-40 text-center text-brand">
                  <Spinner />
                </td>
              </tr>
            ) : rows.length === 0 ? null : (
              rows.map((row) => {
                const highlighted = isRowHighlighted?.(row.original) ?? false
                return (
                  <tr key={row.id} data-highlighted={highlighted || undefined} className="group">
                    {row.getAllCells().map((cell) => (
                      // Cell content is rendered by the column definition; a plain <td> is not a control.
                      // oxlint-disable-next-line jsx-a11y/control-has-associated-label
                      <td
                        key={cell.id}
                        className={cn(
                          'h-[50px] border-s border-b border-line-table px-4 py-2 text-body text-ink-strong group-data-highlighted:bg-brand-soft first:border-s-0',
                          cell.column.columnDef.meta?.cellClassName,
                        )}
                      >
                        <table.FlexRender cell={cell} />
                      </td>
                    ))}
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>
      {!isLoading && rows.length === 0 ? empty : null}
      {footer}
    </div>
  )
}
