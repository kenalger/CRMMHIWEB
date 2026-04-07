export type ActivityType = 'Call' | 'Message' | 'Meeting'

export interface OpportunityActivityResponse {
  id: number
  salesPersonId: number
  type: ActivityType
  subject: string
  timestamp: string
  opportunityId: string
  location?: string
}

export interface CreateOpportunityActivityRequest {
  type: ActivityType
  subject: string
  location?: string
}

export interface ActivityItem {
  id: string
  type:
    | 'person_created'
    | 'person_updated'
    | 'person_converted'
    | 'opportunity_created'
    | 'opportunity_updated'
    | 'opportunity_won'
    | 'opportunity_lost'
  title: string
  description?: string
  actorName: string
  actorInitials: string
  createdAtUtc: string
}
