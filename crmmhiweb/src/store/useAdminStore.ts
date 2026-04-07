import { create } from 'zustand'
import { adminService } from '@/services/adminService'
import { getErrorMessage } from '@/services/api'
import type { PersonResponse } from '@/types/person.types'
import type { OpportunityResponse, ReassignOpportunityRequest, ReassignmentHistoryResponse } from '@/types/opportunity.types'
import type { TaskResponse, AdminCreateTaskRequest } from '@/types/task.types'

interface AdminState {
  contacts: PersonResponse[]
  prospects: OpportunityResponse[]
  tasks: TaskResponse[]
  isLoading: boolean
  error: string | null

  fetchContacts: () => Promise<void>
  fetchProspects: () => Promise<void>
  fetchTasks: () => Promise<void>
  createTask: (data: AdminCreateTaskRequest) => Promise<void>
  reassignProspect: (id: string, data: ReassignOpportunityRequest) => Promise<void>
  getReassignmentHistory: (id: string) => Promise<ReassignmentHistoryResponse[]>
  reset: () => void
}

export const useAdminStore = create<AdminState>()((set) => ({
  contacts: [],
  prospects: [],
  tasks: [],
  isLoading: false,
  error: null,

  fetchContacts: async () => {
    set({ isLoading: true, error: null })
    try {
      const res = await adminService.getContacts()
      set({ contacts: res.data.items, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  fetchProspects: async () => {
    set({ isLoading: true, error: null })
    try {
      const res = await adminService.getProspects()
      set({ prospects: res.data.items, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  fetchTasks: async () => {
    set({ isLoading: true, error: null })
    try {
      const res = await adminService.getTasks()
      set({ tasks: res.data.items, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  createTask: async (data) => {
    try {
      await adminService.createTask(data)
      const res = await adminService.getTasks()
      set({ tasks: res.data.items })
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  },

  reassignProspect: async (id, data) => {
    try {
      await adminService.reassignProspect(id, data)
      const res = await adminService.getProspects()
      set({ prospects: res.data.items })
    } catch (error) {
      throw new Error(getErrorMessage(error))
    }
  },

  getReassignmentHistory: async (id) => {
    const res = await adminService.getReassignmentHistory(id)
    return res.data
  },

  reset: () => set({ contacts: [], prospects: [], tasks: [], isLoading: false, error: null }),
}))
