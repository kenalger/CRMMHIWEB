import { api } from './api'
import type { AuthResponse } from '@/types/auth.types'
import type {
  CreateOrganizationRequest,
  JoinOrganizationRequest,
  MemberResponse,
  OnboardingStatusResponse,
  OrganizationResponse,
  UpdateMemberRoleRequest,
} from '@/types/organization.types'

export const organizationService = {
  getOnboardingStatus: () =>
    api.get<OnboardingStatusResponse>('/api/organizations/onboarding'),

  getCurrent: () =>
    api.get<OrganizationResponse>('/api/organizations/current'),

  create: (data: CreateOrganizationRequest) =>
    api.post<AuthResponse>('/api/organizations', data),

  join: (data: JoinOrganizationRequest) =>
    api.post<AuthResponse>('/api/organizations/join', data),

  getMembers: () =>
    api.get<MemberResponse[]>('/api/organizations/members'),

  removeMember: (memberId: number) =>
    api.delete(`/api/organizations/members/${memberId}`),

  updateMemberRole: (data: UpdateMemberRoleRequest) =>
    api.put(`/api/organizations/members/role`, data),
}
