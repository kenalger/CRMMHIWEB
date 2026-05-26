import { api } from './api'
import type {
  ActivityKpiResponse,
  ContactActivityReportResponse,
  CreateActivityKpiRequest,
  KpiReportResponse,
  UpdateActivityKpiRequest,
} from '@/types/activityKpi.types'

export const activityKpiService = {
  // Admin/CoAdmin only
  getAll: (salesUserId?: number, includeDisabled = false) => {
    const params: Record<string, string> = {}
    if (salesUserId) params.salesUserId = String(salesUserId)
    if (includeDisabled) params.includeDisabled = 'true'
    return api.get<ActivityKpiResponse[]>('/api/activity-kpis', { params })
  },

  // Current user's KPIs
  getMine: () => api.get<ActivityKpiResponse[]>('/api/activity-kpis/me'),

  getById: (id: number) =>
    api.get<ActivityKpiResponse>(`/api/activity-kpis/${id}`),

  // Variance report — admins see whole org, sales users see their own
  getReport: (params: {
    salesUserId?: number
    from?: string
    to?: string
  } = {}) => {
    const query: Record<string, string> = {}
    if (params.salesUserId) query.salesUserId = String(params.salesUserId)
    if (params.from) query.from = params.from
    if (params.to) query.to = params.to
    return api.get<KpiReportResponse>('/api/activity-kpis/report', { params: query })
  },

  // Admin/CoAdmin only — contacts with activities (via Opportunity)
  getContactActivityReport: (params: { from?: string; to?: string } = {}) => {
    const query: Record<string, string> = {}
    if (params.from) query.from = params.from
    if (params.to) query.to = params.to
    return api.get<ContactActivityReportResponse>(
      '/api/activity-kpis/contact-activity-report',
      { params: query },
    )
  },

  // Admin/CoAdmin only
  assign: (data: CreateActivityKpiRequest) =>
    api.post<ActivityKpiResponse>('/api/activity-kpis', data),

  // Admin/CoAdmin only
  update: (id: number, data: UpdateActivityKpiRequest) =>
    api.post<ActivityKpiResponse>(`/api/activity-kpis/${id}/update`, data),

  // Admin/CoAdmin only — soft delete
  disable: (id: number) =>
    api.post<ActivityKpiResponse>(`/api/activity-kpis/${id}/disable`),
}
