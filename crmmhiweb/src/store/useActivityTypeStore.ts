import { create } from 'zustand'
import { activityTypeService } from '@/services/activityTypeService'
import { getErrorMessage } from '@/services/api'
import type {
  ActivityTypeResponse,
  CreateActivityTypeRequest,
  EditActivityTypeRequest,
  ListActivityTypeRequest,
} from '@/types/activityType.types'

interface ActivityTypeState {
  activityTypes: ActivityTypeResponse[]
  active: ActivityTypeResponse[]
  isLoading: boolean
  error: string | null

  fetch: (request?: ListActivityTypeRequest) => Promise<void>
  fetchActive: () => Promise<void>
  create: (data: CreateActivityTypeRequest) => Promise<ActivityTypeResponse>
  edit: (data: EditActivityTypeRequest) => Promise<ActivityTypeResponse>
  disable: (id: number) => Promise<void>
  enable: (id: number) => Promise<void>
  reset: () => void
}

export const useActivityTypeStore = create<ActivityTypeState>()((set) => ({
  activityTypes: [],
  active: [],
  isLoading: false,
  error: null,

  fetch: async (request) => {
    set({ isLoading: true, error: null })
    try {
      const res = await activityTypeService.list(request)
      set({ activityTypes: res.data, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  fetchActive: async () => {
    try {
      const res = await activityTypeService.getActive()
      set({ active: res.data })
    } catch (error) {
      set({ error: getErrorMessage(error) })
    }
  },

  create: async (data) => {
    const res = await activityTypeService.create(data)
    set((state) => ({ activityTypes: [...state.activityTypes, res.data] }))
    return res.data
  },

  edit: async (data) => {
    const res = await activityTypeService.edit(data)
    set((state) => ({
      activityTypes: state.activityTypes.map((a) => (a.id === res.data.id ? res.data : a)),
    }))
    return res.data
  },

  disable: async (id) => {
    const res = await activityTypeService.disable(id)
    set((state) => ({
      activityTypes: state.activityTypes.map((a) => (a.id === id ? res.data : a)),
    }))
  },

  enable: async (id) => {
    const res = await activityTypeService.enable(id)
    set((state) => ({
      activityTypes: state.activityTypes.map((a) => (a.id === id ? res.data : a)),
    }))
  },

  reset: () => set({ activityTypes: [], active: [], isLoading: false, error: null }),
}))
