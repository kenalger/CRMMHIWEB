import { api } from './api'
import type {
  CreateSalesStageRequest,
  SalesStageResponse,
  UpdateSalesStageRequest,
} from '@/types/salesStage.types'

export const salesStageService = {
  getAll: (search?: string, isActive?: boolean) => {
    const params: Record<string, string> = {}
    if (search) params.search = search
    if (isActive !== undefined) params.isActive = String(isActive)
    return api.get<SalesStageResponse[]>('/api/sales-stages', { params })
  },

  getById: (id: number) =>
    api.get<SalesStageResponse>(`/api/sales-stages/${id}`),

  create: (data: CreateSalesStageRequest) =>
    api.post<SalesStageResponse>('/api/sales-stages', data),

  update: (id: number, data: UpdateSalesStageRequest) =>
    api.post<SalesStageResponse>(`/api/sales-stages/${id}/update`, data),

  reorder: (stageIds: number[]) =>
    api.post('/api/sales-stages/reorder', { stageIds }),

  delete: (id: number) =>
    api.post(`/api/sales-stages/${id}/delete`),
}
