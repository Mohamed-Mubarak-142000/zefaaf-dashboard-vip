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

import { Skeleton } from '../skeleton'

/** Varying bar widths so placeholder rows read like real data, not a grid. */
const skeletonWidths = ['w-3/4', 'w-1/2', 'w-2/3', 'w-5/6', 'w-2/5']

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
  /** Placeholder rows shown while loading (match the page size to avoid layout shift). */
  skeletonRows?: number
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
  skeletonRows = 5,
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
  const leafColumns = table.getAllLeafColumns()

  return (
    <div className={cn('overflow-hidden rounded-lg border border-line-table bg-surface', className)}>
      <div className="overflow-x-auto">
        {/* Below ~44rem the table scrolls sideways instead of squeezing its columns. */}
        <table aria-busy={isLoading || undefined} className="w-full min-w-[44rem] border-collapse text-start">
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
            {isLoading
              ? Array.from({ length: skeletonRows }, (_, rowIndex) => (
                  <tr key={`skeleton-${rowIndex}`}>
                    {leafColumns.map((column, columnIndex) => (
                      <td
                        key={column.id}
                        aria-hidden
                        className={cn(
                          'h-[3.125rem] border-s border-b border-line-table px-4 py-2 first:border-s-0',
                          column.columnDef.meta?.cellClassName,
                        )}
                      >
                        <Skeleton
                          className={cn(
                            'h-3.5',
                            skeletonWidths[(rowIndex + columnIndex) % skeletonWidths.length],
                          )}
                        />
                      </td>
                    ))}
                  </tr>
                ))
              : rows.length === 0
                ? null
                : rows.map((row) => {
                    const highlighted = isRowHighlighted?.(row.original) ?? false
                    return (
                      <tr key={row.id} data-highlighted={highlighted || undefined} className="group">
                        {row.getAllCells().map((cell) => (
                          // Cell content is rendered by the column definition; a plain <td> is not a control.
                          // oxlint-disable-next-line jsx-a11y/control-has-associated-label
                          <td
                            key={cell.id}
                            className={cn(
                              // Cells keep their text on one line; narrow screens scroll the table instead of wrapping.
                              'h-[3.125rem] border-s border-b border-line-table px-4 py-2 text-body whitespace-nowrap text-ink-strong group-data-highlighted:bg-brand-soft first:border-s-0',
                              cell.column.columnDef.meta?.cellClassName,
                            )}
                          >
                            <table.FlexRender cell={cell} />
                          </td>
                        ))}
                      </tr>
                    )
                  })}
          </tbody>
        </table>
      </div>
      {!isLoading && rows.length === 0 ? empty : null}
      {footer}
    </div>
  )
}
