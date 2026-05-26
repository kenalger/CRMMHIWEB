import { api } from './api'
import type { PagedResponse } from '@/types/common.types'
import type {
  AdminCreateTaskRequest,
  CreateTaskRequest,
  ReassignTaskRequest,
  TaskResponse,
  UpdateTaskRequest,
} from '@/types/task.types'

export const tasksService = {
  getAll: (page = 1, pageSize = 20, search?: string, status?: string) => {
    const params: Record<string, string> = { page: String(page), pageSize: String(pageSize) }
    if (search) params.search = search
    if (status) params.status = status
    return api.get<PagedResponse<TaskResponse>>('/api/taskitineraries', { params })
  },

  getById: (id: number) =>
    api.get<TaskResponse>(`/api/taskitineraries/${id}`),

  create: (data: CreateTaskRequest) =>
    api.post<TaskResponse>('/api/taskitineraries', data),

  update: (id: number, data: UpdateTaskRequest) =>
    api.post<TaskResponse>(`/api/taskitineraries/${id}/update`, data),

  changeStatus: (id: number, status: string) =>
    api.post<TaskResponse>(`/api/taskitineraries/${id}/status`, { status }),

  delete: (id: number) =>
    api.post(`/api/taskitineraries/${id}/delete`),

  adminCreate: (data: AdminCreateTaskRequest) =>
    api.post<TaskResponse>('/api/admin/tasks', data),

  reassign: (id: number, data: ReassignTaskRequest) =>
    api.post<TaskResponse>(`/api/taskitineraries/${id}/reassign`, data),
}
