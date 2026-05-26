export interface TaskResponse {
  id: number
  description: string
  opportunityId: string | null
  timestamp: string
  organizationId: number
  status: string
  priority: string
  completeAt: string
  ownerUserId: number
  ownerUserName: string
  createdByUserId: number
}

export interface CreateTaskRequest {
  description: string
  opportunityId: string | null
  priority: string
  completeAt: string
}

export interface UpdateTaskRequest {
  description: string
  opportunityId: string | null
  status: string
  priority: string
  completeAt: string
}

export interface AdminCreateTaskRequest {
  assignToUserId: number
  description: string
  opportunityId: string | null
  priority: string
  completeAt: string
}

export interface ReassignTaskRequest {
  newOwnerUserId: number
}
