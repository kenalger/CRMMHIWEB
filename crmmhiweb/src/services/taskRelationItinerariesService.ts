import { api } from './api'

export interface TaskRelationItineraryResponse {
  id: string
  itineraryId: string
  taskId: number
}

export interface CreateTaskRelationItineraryRequest {
  itineraryId: string
  taskId: number
}

export const taskRelationItinerariesService = {
  getByItineraryId: (itineraryId: string) =>
    api.get<TaskRelationItineraryResponse[]>(`/api/taskrelationitineraries/itinerary/${itineraryId}`),

  getByTaskId: (taskId: number) =>
    api.get<TaskRelationItineraryResponse[]>(`/api/taskrelationitineraries/task/${taskId}`),

  create: (data: CreateTaskRelationItineraryRequest) =>
    api.post<TaskRelationItineraryResponse>('/api/taskrelationitineraries', data),

  delete: (id: string) =>
    api.post<void>(`/api/taskrelationitineraries/${id}/delete`),
}
