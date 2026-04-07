export interface OpportunityResponse {
  id: string
  organizationId: number
  ownerUserId: number
  name: string
  description?: string
  item: string
  amount: number
  expectedCloseDateUtc?: string
  status: string
  rating: string
  salesStageId: number | null
  salesStageName: string | null
  closeReason?: string
  personId?: string
  personName?: string
  createdAtUtc: string
  updatedAtUtc: string
}

export interface CreateOpportunityRequest {
  name: string
  description?: string
  item: string
  amount: number
  salesStageId?: number | null
  expectedCloseDateUtc?: string
  personId?: string
}

export interface UpdateOpportunityRequest {
  name: string
  description?: string
  item: string
  amount: number
  expectedCloseDateUtc?: string
  status?: string
  salesStageId?: number | null
  closeReason?: string
  personId?: string
}

export interface ReassignOpportunityRequest {
  newOwnerUserId: number
  reason?: string
}

export interface ReassignmentHistoryResponse {
  id: number
  opportunityId: string
  fromUserId: number
  fromUserName: string
  toUserId: number
  toUserName: string
  reassignedByUserId: number
  reassignedByUserName: string
  reason?: string
  reassignedAtUtc: string
}
