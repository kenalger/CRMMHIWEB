export interface PagedResponse<T> {
  items: T[]
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
  totalAmount: number
}

export interface ApiError {
  message: string
  status: number
}
