import { api } from './api'
import type { PagedResponse } from '@/types/common.types'
import type {
  CreateOpportunityRequest,
  OpportunityResponse,
  ReassignOpportunityRequest,
  ReassignmentHistoryResponse,
  UpdateOpportunityRequest,
} from '@/types/opportunity.types'
import type { OpportunityActivityResponse, CreateOpportunityActivityRequest } from '@/types/activity.types'

export const opportunitiesService = {
  getByOrganization: (page = 1, pageSize = 20, search?: string) => {
    const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) }
    if (search) params.search = search
    return api.get<PagedResponse<OpportunityResponse>>('/api/opportunities/by-organization', { params })
  },

  getByUser: (page = 1, pageSize = 20, search?: string) => {
    const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) }
    if (search) params.search = search
    return api.get<PagedResponse<OpportunityResponse>>('/api/opportunities/by-user', { params })
  },

  getByOrganizationAndUser: (page = 1, pageSize = 20, search?: string) => {
    const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) }
    if (search) params.search = search
    return api.get<PagedResponse<OpportunityResponse>>('/api/opportunities/by-organization-and-user', { params })
  },

  getById: (id: string) =>
    api.get<OpportunityResponse>(`/api/opportunities/${id}`),

  create: (data: CreateOpportunityRequest) =>
    api.post<OpportunityResponse>('/api/opportunities', data),

  update: (id: string, data: UpdateOpportunityRequest) =>
    api.post<OpportunityResponse>(`/api/opportunities/${id}/update`, data),

  changeSalesStage: (id: string, salesStageId: number | null) =>
    api.patch<OpportunityResponse>(`/api/opportunities/${id}/sales-stage`, { salesStageId }),

  changeStatus: (id: string, status: string, closeReason?: string) =>
    api.patch<OpportunityResponse>(`/api/opportunities/${id}/status`, { status, closeReason }),

  changeRating: (id: string, rating: string) =>
    api.patch<OpportunityResponse>(`/api/opportunities/${id}/rating`, { rating }),

  reassign: (id: string, data: ReassignOpportunityRequest) =>
    api.patch<OpportunityResponse>(`/api/opportunities/${id}/reassign`, data),

  getReassignmentHistory: (id: string) =>
    api.get<ReassignmentHistoryResponse[]>(`/api/opportunities/${id}/reassignment-history`),

  getActivities: (id: string) =>
    api.get<OpportunityActivityResponse[]>(`/api/opportunities/${id}/activities`),

  createActivity: (id: string, data: CreateOpportunityActivityRequest) =>
    api.post<OpportunityActivityResponse>(`/api/opportunities/${id}/activities`, data),
}
