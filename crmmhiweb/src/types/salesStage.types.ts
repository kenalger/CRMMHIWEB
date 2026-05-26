export interface SalesStageResponse {
  id: number
  organizationId: number
  name: string
  description?: string | null
  displayOrder: number
  isActive: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

export interface CreateSalesStageRequest {
  name: string
  description?: string | null
}

export interface UpdateSalesStageRequest {
  name: string
  description?: string | null
  displayOrder: number
  isActive: boolean
}
