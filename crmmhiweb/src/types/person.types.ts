export interface PersonResponse {
  id: string
  organizationId: number
  /** Null when the contact is unowned (released to the org, claimable by anyone). */
  ownerUserId: number | null
  status: string
  firstName: string
  lastName: string
  email?: string
  phone?: string
  companyName?: string
  sourceId?: number
  sourceName?: string
  isActive: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

export interface CreatePersonRequest {
  status?: string
  firstName: string
  lastName: string
  email?: string
  phone?: string
  companyName?: string
  sourceId?: number
}

export interface UpdatePersonRequest {
  status?: string
  firstName: string
  lastName: string
  email?: string
  phone?: string
  companyName?: string
  sourceId?: number
  isActive?: boolean
}
