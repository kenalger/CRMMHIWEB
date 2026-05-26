export interface OpportunityItemDTO {
  id?: string
  itemName: string
  quantity: number
  price: number
}

export interface OpportunityResponse {
  id: string
  organizationId: number
  ownerUserId: number
  name: string
  description?: string
  /** Legacy single-item field. Prefer `items` for new code. */
  item: string
  /** Multiple line items. Backend synthesizes a single entry from `item` for old data. */
  items: OpportunityItemDTO[]
  amount: number
  expectedCloseDateUtc?: string
  status: string
  rating: string
  salesStageId: number | null
  salesStageName: string | null
  closeReason?: string
  personId?: string
  personName?: string
  personCompanyName?: string
  /** True when the deal has been released back to the org and is claimable by any member. */
  isReleased: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

export interface CreateOpportunityRequest {
  name: string
  description?: string
  /** Legacy single-item field — keep sending for back-compat with old clients/middleware. */
  item?: string
  /** New: send full list. Trading orgs: 1+, Realty orgs: exactly 1. */
  items?: OpportunityItemDTO[]
  amount: number
  salesStageId?: number | null
  expectedCloseDateUtc?: string
  personId?: string
}

export interface UpdateOpportunityRequest {
  name: string
  description?: string
  item?: string
  items?: OpportunityItemDTO[]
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
