import { api } from './api'
import type { AuthResponse } from '@/types/auth.types'

import type {
  CreateOrganizationRequest,
  JoinOrganizationRequest,
  MemberResponse,
  OnboardingStatusResponse,
  OrganizationResponse,
  UpdateMemberRoleRequest,
  UserOrganization,
} from '@/types/organization.types'

export const organizationService = {
  getMine: () =>
    api.get<UserOrganization[]>('/api/organizations/mine'),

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
    api.post(`/api/organizations/members/${memberId}/remove`),

  updateMemberRole: (data: UpdateMemberRoleRequest) =>
    api.post(`/api/organizations/members/role`, data),

  selectOrganization: (organizationId: number) =>
    api.post<AuthResponse>(`/api/auth/select-organization`, { organizationId }),

  leave: (password: string) =>
    api.post<{ message: string }>('/api/organizations/leave', { password }),
}
