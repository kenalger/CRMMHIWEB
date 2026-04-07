import { api } from './api'
import type {
  CreateSourceRequest,
  SourceResponse,
  UpdateSourceRequest,
} from '@/types/source.types'

export const sourceService = {
  getAll: (search?: string, isActive?: boolean) => {
    const params: Record<string, string> = {}
    if (search) params.search = search
    if (isActive !== undefined) params.isActive = String(isActive)
    return api.get<SourceResponse[]>('/api/sources', { params })
  },

  getById: (id: number) =>
    api.get<SourceResponse>(`/api/sources/${id}`),

  create: (data: CreateSourceRequest) =>
    api.post<SourceResponse>('/api/sources', data),

  update: (id: number, data: UpdateSourceRequest) =>
    api.post<SourceResponse>(`/api/sources/${id}/update`, data),

  delete: (id: number) =>
    api.post(`/api/sources/${id}/delete`),
}
