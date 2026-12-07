/** Standard list envelope returned by every paginated endpoint. */
export interface Paginated<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}

export interface PageParams {
  page: number
  pageSize?: number
}

export const DEFAULT_PAGE_SIZE = 10
