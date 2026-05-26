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

export interface MemberContact {
  id: string
  firstName: string
  lastName: string
  companyName?: string | null
  isActive: boolean
  lastContactedAtUtc: string
  interactions: number
}

export interface MemberDeal {
  id: string
  name: string
  companyName?: string | null
  personName?: string | null
  amount: number
  status: 'Open' | 'Won' | 'Lost' | string
  rating: string
  stageName?: string | null
  createdAtUtc: string
  updatedAtUtc: string
  closedAtUtc?: string | null
  cycleDays?: number | null
  lastActivityAtUtc?: string | null
  closeReason?: string | null
}

export interface MonthlyRevenuePoint {
  period: string
  monthStartUtc: string
  value: number
  count: number
}

export interface StagePerformance {
  stageId?: number | null
  name: string
  count: number
  value: number
  conversion: number
}

export interface LossReasonBreakdown {
  reason: string
  count: number
  value: number
}

export interface MemberRecentActivity {
  id: number
  type: string
  activityTypeName?: string | null
  activityTypeCategory?: string | null
  subject?: string | null
  timestamp: string
  opportunityId: string
  opportunityName?: string | null
  personName?: string | null
  personCompanyName?: string | null
  location?: string | null
}

export interface MemberPerformanceResponse {
  userId: number
  firstName: string
  lastName: string
  role: string
  contactsCount: number
  activeContactsCount: number
  prospectsCount: number
  pipelineValue: number
  wonValue: number
  lostValue: number
  contacts: MemberContact[]
  deals: MemberDeal[]
  monthlyClosedRevenue: MonthlyRevenuePoint[]
  stages: StagePerformance[]
  lossReasons: LossReasonBreakdown[]
  recentActivities: MemberRecentActivity[]
}

export interface StaleDealItem {
  id: string
  name: string
  amount: number
  status: string
  stageName?: string | null
  personName?: string | null
  companyName?: string | null
  createdAtUtc: string
  lastActivityAtUtc?: string | null
  daysSinceLastMovement: number
}

export interface StaleDealsResponse {
  /** Deals the current user owns that have never had an activity logged. */
  noActivity: StaleDealItem[]
  /** Open deals (not Won / not Lost) with no movement in the configured staleDays window. */
  staleOpen: StaleDealItem[]
}

export interface LeaderboardMember {
  userId: number
  firstName: string
  lastName: string
  role: string
  wonValue: number
  pipelineValue: number
  prospectsCount: number
}

export interface AdminLandingResponse {
  ytdRevenue: number
  mtdRevenue: number
  totalActiveDeals: number
  topMembers: LeaderboardMember[]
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

  // Movement of Sales Representative — derived from OpportunityHistory
  movementOfSalesRepresentative: number
  stageMovements: number
  activitiesLogged: number
}
