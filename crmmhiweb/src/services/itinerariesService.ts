import { api } from './api'
import type { PagedResponse } from '@/types/common.types'
import type {
  CreateItineraryRequest,
  ItineraryResponse,
  UpdateItineraryRequest,
} from '@/types/itinerary.types'

export const itinerariesService = {
  getAll: (page = 1, pageSize = 20, search?: string, status?: string) => {
    const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) }
    if (search) params.search = search
    if (status) params.status = status
    return api.get<PagedResponse<ItineraryResponse>>('/api/itineraries', { params })
  },

  getById: (id: string) =>
    api.get<ItineraryResponse>(`/api/itineraries/${id}`),

  create: (data: CreateItineraryRequest) =>
    api.post<ItineraryResponse>('/api/itineraries', data),

  update: (id: string, data: UpdateItineraryRequest) =>
    api.post<ItineraryResponse>(`/api/itineraries/${id}/update`, data),

  changeStatus: (id: string, status: string) =>
    api.patch<ItineraryResponse>(`/api/itineraries/${id}/status`, { status }),

  delete: (id: string) =>
    api.post(`/api/itineraries/${id}/delete`),
}
