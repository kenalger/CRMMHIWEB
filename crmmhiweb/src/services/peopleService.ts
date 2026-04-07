import { api } from './api'
import type { PagedResponse } from '@/types/common.types'
import type {
  ConvertPersonRequest,
  ConvertPersonResponse,
  CreatePersonRequest,
  PersonResponse,
  UpdatePersonRequest,
} from '@/types/person.types'

export const peopleService = {
  getAll: (page = 1, pageSize = 20, search?: string, status?: string, sourceId?: string) => {
    const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) }
    if (search) params.search = search
    if (status) params.status = status
    if (sourceId) params.sourceId = sourceId
    return api.get<PagedResponse<PersonResponse>>('/api/people', { params })
  },

  getMyContacts: (page = 1, pageSize = 20, search?: string, status?: string, sourceId?: string) => {
    const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) }
    if (search) params.search = search
    if (status) params.status = status
    if (sourceId) params.sourceId = sourceId
    return api.get<PagedResponse<PersonResponse>>('/api/people/my-contacts', { params })
  },

  getById: (id: string) =>
    api.get<PersonResponse>(`/api/people/${id}`),

  create: (data: CreatePersonRequest) =>
    api.post<PersonResponse>('/api/people', data),

  update: (id: string, data: UpdatePersonRequest) =>
    api.post<PersonResponse>(`/api/people/${id}/update`, data),

  convert: (id: string, data: ConvertPersonRequest) =>
    api.post<ConvertPersonResponse>(`/api/people/${id}/convert`, data),

  changeStatus: (id: string, status: string) =>
    api.patch<PersonResponse>(`/api/people/${id}/status`, { status }),
}
