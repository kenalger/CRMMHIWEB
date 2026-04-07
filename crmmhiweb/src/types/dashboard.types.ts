import type { OpportunityResponse } from './opportunity.types'
import type { PersonResponse } from './person.types'

export interface DashboardSummary {
  peopleCount: number
  peopleChange?: number
  opportunitiesCount: number
  opportunitiesChange?: number
  activeOpportunitiesAmount: number
}

export interface MyDataResponse {
  people: PersonResponse[]
  opportunities: OpportunityResponse[]
}

export interface StatusBreakdown {
  status: string
  count: number
  totalAmount: number
}

export interface RatingBreakdown {
  rating: string
  count: number
  totalAmount: number
}

export interface MemberInsight {
  userId: number
  firstName: string
  lastName: string
  role: string
  contactsCount: number
  prospectsCount: number
  pipelineValue: number
  wonValue: number
  lostValue: number
}

export interface InsightsResponse {
  totalContacts: number
  activeContacts: number
  inactiveContacts: number
  newContactsLast30Days: number
  totalProspects: number
  prospectsByStatus: StatusBreakdown[]
  prospectsByRating: RatingBreakdown[]
  totalPipelineValue: number
  wonValue: number
  lostValue: number
  openValue: number
  totalMembers: number
  memberInsights: MemberInsight[]
}
