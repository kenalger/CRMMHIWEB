export interface ItineraryResponse {
  id: string
  title: string
  description: string
  createdDate: string
  ownerUserId: number
  status: string
  opportunityId: string | null
  organizationId: number
}

export interface CreateItineraryRequest {
  title: string
  description: string
  opportunityId: string | null
}

export interface UpdateItineraryRequest {
  title: string
  description: string
  status: string
  opportunityId: string | null
}
