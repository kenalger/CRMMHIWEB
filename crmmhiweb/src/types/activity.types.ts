// Legacy fixed type — preserved for backward compat with old code paths.
// New code should rely on organization-defined ActivityTypes.
export type ActivityType = string

export interface OpportunityActivityAttachment {
  id: number
  activityId: number
  fileName: string
  fileUrl: string
  fileType?: string | null
  fileSize: number
  uploadedAt: string
  uploadedBy: number
}

export interface OpportunityActivityResponse {
  id: number
  salesPersonId: number
  type: string
  activityTypeId?: number | null
  activityTypeName?: string | null
  activityTypeCategory?: string | null
  subject?: string | null
  timestamp: string
  opportunityId: string
  location?: string
  attachments?: OpportunityActivityAttachment[]
}

export interface CreateOpportunityActivityRequest {
  /**
   * Legacy free-text type. Optional now — prefer activityTypeId. Backend will
   * resolve a free-text type to a matching ActivityType for the org if sent.
   */
  type?: string
  /** Preferred — references the organization's ActivityType row. */
  activityTypeId?: number
  /** Optional — activities can be saved without a subject. */
  subject?: string
  location?: string
}

export interface ActivityItem {
  id: string
  type:
    | 'person_created'
    | 'person_updated'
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
