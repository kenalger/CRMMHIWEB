export interface SalesStageResponse {
  id: number
  organizationId: number
  name: string
  displayOrder: number
  isActive: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

export interface CreateSalesStageRequest {
  name: string
}

export interface UpdateSalesStageRequest {
  name: string
  displayOrder: number
  isActive: boolean
}
