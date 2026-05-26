import { api } from './api'
import type {
  ActivityTypeResponse,
  CreateActivityTypeRequest,
  EditActivityTypeRequest,
  ListActivityTypeRequest,
} from '@/types/activityType.types'

export const activityTypeService = {
  list: (request: ListActivityTypeRequest = {}) =>
    api.post<ActivityTypeResponse[]>('/api/activity-type/list', request),

  getActive: () =>
    api.get<ActivityTypeResponse[]>('/api/activity-type/active'),

  getById: (id: number) =>
    api.get<ActivityTypeResponse>(`/api/activity-type/${id}`),

  create: (data: CreateActivityTypeRequest) =>
    api.post<ActivityTypeResponse>('/api/activity-type/create', data),

  edit: (data: EditActivityTypeRequest) =>
    api.post<ActivityTypeResponse>('/api/activity-type/edit', data),

  disable: (id: number) =>
    api.post<ActivityTypeResponse>('/api/activity-type/disable', { id }),

  enable: (id: number) =>
    api.post<ActivityTypeResponse>('/api/activity-type/enable', { id }),
}
