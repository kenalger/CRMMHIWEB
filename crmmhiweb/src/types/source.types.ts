export interface SourceResponse {
  id: number
  organizationId: number
  name: string
  isActive: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

export interface CreateSourceRequest {
  name: string
}

export interface UpdateSourceRequest {
  name: string
  isActive: boolean
}
