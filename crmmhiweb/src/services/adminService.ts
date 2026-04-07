import { api } from './api'
import type { PersonResponse } from '@/types/person.types'
import type { OpportunityResponse, ReassignOpportunityRequest, ReassignmentHistoryResponse } from '@/types/opportunity.types'
import type { TaskResponse, AdminCreateTaskRequest } from '@/types/task.types'

interface PagedResult<T> {
  items: T[]
  totalCount: number
  page: number
  totalPages: number
}

export const adminService = {
  getContacts: (page = 1, pageSize = 20, search?: string, status?: string) => {
    const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) }
    if (search) params.search = search
    if (status) params.status = status
    return api.get<PagedResult<PersonResponse>>('/api/admin/contacts', { params })
  },

  getProspects: (page = 1, pageSize = 20, search?: string) => {
    const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) }
    if (search) params.search = search
    return api.get<PagedResult<OpportunityResponse>>('/api/admin/prospects', { params })
  },

  getTasks: (page = 1, pageSize = 20, search?: string, status?: string) => {
    const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) }
    if (search) params.search = search
    if (status) params.status = status
    return api.get<PagedResult<TaskResponse>>('/api/admin/tasks', { params })
  },

  createTask: (data: AdminCreateTaskRequest) =>
    api.post<TaskResponse>('/api/admin/tasks', data),

  reassignProspect: (id: string, data: ReassignOpportunityRequest) =>
    api.patch<OpportunityResponse>(`/api/admin/prospects/${id}/reassign`, data),

  getReassignmentHistory: (id: string) =>
    api.get<ReassignmentHistoryResponse[]>(`/api/admin/prospects/${id}/reassignment-history`),
}
