export interface ActivityTypeResponse {
  id: number
  organizationId: number
  name: string
  category?: string | null
  description?: string | null
  sequenceNo: number
  isSystemDefault: boolean
  isActive: boolean
  createdBy: number
  createdDate: string
  updatedBy?: number | null
  updatedDate?: string | null
}

export interface CreateActivityTypeRequest {
  name: string
  category?: string | null
  description?: string | null
  sequenceNo?: number
}

export interface EditActivityTypeRequest {
  id: number
  name: string
  category?: string | null
  description?: string | null
  sequenceNo: number
  isActive: boolean
}

export interface ListActivityTypeRequest {
  search?: string
  category?: string
  isActive?: boolean
}
