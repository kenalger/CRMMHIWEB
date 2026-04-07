import type { OpportunityResponse } from './opportunity.types'

export interface PersonResponse {
  id: string
  organizationId: number
  ownerUserId: number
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

export interface ConvertPersonRequest {
  opportunityName: string
  item: string
  amount: number
  expectedCloseDateUtc?: string
}

export interface ConvertPersonResponse {
  person: PersonResponse
  opportunity: OpportunityResponse
}
