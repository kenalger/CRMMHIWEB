import { api } from './api'
import type {
  CreateOpportunityRequest,
  OpportunityResponse,
  ReassignOpportunityRequest,
  ReassignmentHistoryResponse,
  UpdateOpportunityRequest,
} from '@/types/opportunity.types'
import type {
  CreateOpportunityActivityRequest,
  OpportunityActivityAttachment,
  OpportunityActivityResponse,
} from '@/types/activity.types'
import type { PagedResponse } from '@/types/common.types'

export interface OpportunityListFilters {
  search?: string
  /** Multi-select: empty/omitted = "any stage". */
  stages?: number[]
  /** Multi-select: empty/omitted = "any status". */
  statuses?: string[]
  /** Multi-select: empty/omitted = "any rating". */
  ratings?: string[]
  /** Multi-select owner filter — only honored by /by-organization. Empty/omitted = "any owner". */
  ownerUserIds?: number[]
  /** Restrict the list to released deals only (Released tab). */
  released?: boolean
}

function buildListParams(page: number, pageSize: number, filters?: OpportunityListFilters) {
  const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) }
  if (filters?.search) params.search = filters.search
  if (filters?.stages && filters.stages.length > 0) params.stage = filters.stages.join(',')
  if (filters?.statuses && filters.statuses.length > 0) params.status = filters.statuses.join(',')
  if (filters?.ratings && filters.ratings.length > 0) params.rating = filters.ratings.join(',')
  if (filters?.ownerUserIds && filters.ownerUserIds.length > 0)
    params.ownerUserId = filters.ownerUserIds.join(',')
  if (filters?.released) params.released = 'true'
  return params
}

export const opportunitiesService = {
  getByOrganization: (page = 1, pageSize = 20, filters?: OpportunityListFilters) =>
    api.get<PagedResponse<OpportunityResponse>>('/api/opportunities/by-organization', {
      params: buildListParams(page, pageSize, filters),
    }),

  getByUser: (page = 1, pageSize = 20, filters?: OpportunityListFilters) =>
    api.get<PagedResponse<OpportunityResponse>>('/api/opportunities/by-user', {
      params: buildListParams(page, pageSize, filters),
    }),

  getByOrganizationAndUser: (page = 1, pageSize = 20, filters?: OpportunityListFilters) =>
    api.get<PagedResponse<OpportunityResponse>>('/api/opportunities/by-organization-and-user', {
      params: buildListParams(page, pageSize, filters),
    }),

  getById: (id: string) =>
    api.get<OpportunityResponse>(`/api/opportunities/${id}`),

  create: (data: CreateOpportunityRequest) =>
    api.post<OpportunityResponse>('/api/opportunities', data),

  update: (id: string, data: UpdateOpportunityRequest) =>
    api.post<OpportunityResponse>(`/api/opportunities/${id}/update`, data),

  changeSalesStage: (id: string, salesStageId: number | null) =>
    api.post<OpportunityResponse>(`/api/opportunities/${id}/sales-stage`, { salesStageId }),

  changeStatus: (id: string, status: string, closeReason?: string) =>
    api.post<OpportunityResponse>(`/api/opportunities/${id}/status`, { status, closeReason }),

  changeRating: (id: string, rating: string) =>
    api.post<OpportunityResponse>(`/api/opportunities/${id}/rating`, { rating }),

  /** Release a deal back to the org so any member can claim it. */
  release: (id: string, reason?: string) =>
    api.post<OpportunityResponse>(`/api/opportunities/${id}/release`, { reason }),

  /** Claim a released deal — reassigns to the current user. */
  claim: (id: string) =>
    api.post<OpportunityResponse>(`/api/opportunities/${id}/claim`, {}),

  reassign: (id: string, data: ReassignOpportunityRequest) =>
    api.post<OpportunityResponse>(`/api/opportunities/${id}/reassign`, data),

  getReassignmentHistory: (id: string) =>
    api.get<ReassignmentHistoryResponse[]>(`/api/opportunities/${id}/reassignment-history`),

  getActivities: (id: string) =>
    api.get<PagedResponse<OpportunityActivityResponse>>(`/api/opportunities/${id}/activities`),

  createActivity: (id: string, data: CreateOpportunityActivityRequest) =>
    api.post<OpportunityActivityResponse>(`/api/opportunities/${id}/activities`, data),

  /**
   * Multipart upload of one or more attachments to an existing activity.
   * Axios reads File/Blob objects from FormData and sets the multipart
   * boundary header automatically. We forward `onUploadProgress` so the
   * caller can render a determinate progress bar.
   */
  uploadActivityAttachments: (
    opportunityId: string,
    activityId: number,
    files: File[],
    onUploadProgress?: (loaded: number, total: number) => void,
  ) => {
    const form = new FormData()
    files.forEach((f) => form.append('files', f, f.name))
    return api.post<OpportunityActivityAttachment[]>(
      `/api/opportunities/${opportunityId}/activities/${activityId}/attachments`,
      form,
      {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (!onUploadProgress) return
          onUploadProgress(e.loaded, e.total ?? 0)
        },
      },
    )
  },
}
