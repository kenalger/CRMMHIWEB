export interface UserOrganization {
  id: number
  name: string
  role: string
  memberCount: number
}

export type BusinessType = 'Realty' | 'Trading'

export interface OrganizationResponse {
  id: number
  name: string
  inviteCode: string
  role: string
  /** "Realty" → opportunities have exactly one item; "Trading" → multiple items allowed. */
  businessType: BusinessType
  memberCount: number
  createdAt: string
}

export interface OnboardingStatusResponse {
  hasOrganization: boolean
  organization?: OrganizationResponse
}

export interface MemberResponse {
  id: number
  userId: number
  firstName: string
  lastName: string
  email: string
  role: string
  joinedAt: string
}

export interface CreateOrganizationRequest {
  name: string
  businessType: BusinessType
}

export interface JoinOrganizationRequest {
  inviteCode: string
}

export interface UpdateMemberRoleRequest {
  memberId: number
  role: 'CoAdmin' | 'Member' | 'Supervisor'
}
