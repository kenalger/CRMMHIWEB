import { create } from 'zustand'
import { opportunitiesService } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import type {
  OpportunityResponse,
  CreateOpportunityRequest,
  UpdateOpportunityRequest,
} from '@/types/opportunity.types'

interface OpportunitiesState {
  opportunities: OpportunityResponse[]
  total: number
  page: number
  totalPages: number
  isLoading: boolean
  error: string | null

  fetchOpportunities: (page?: number, search?: string) => Promise<void>
  fetchOrgOpportunities: (page?: number, search?: string) => Promise<void>
  createOpportunity: (data: CreateOpportunityRequest) => Promise<OpportunityResponse>
  updateOpportunity: (id: string, data: UpdateOpportunityRequest) => Promise<void>
  changeStatus: (id: string, status: string, closeReason?: string) => Promise<void>
  changeSalesStage: (id: string, salesStageId: number | null) => Promise<void>
  changeRating: (id: string, rating: string) => Promise<void>
  setPage: (page: number) => void
  reset: () => void
}

export const useOpportunitiesStore = create<OpportunitiesState>()((set) => ({
  opportunities: [],
  total: 0,
  page: 1,
  totalPages: 1,
  isLoading: false,
  error: null,

  fetchOpportunities: async (page = 1, search) => {
    set({ isLoading: true, error: null })
    try {
      const res = await opportunitiesService.getByOrganizationAndUser(page, 20, search)
      set({ opportunities: res.data.items, total: res.data.totalCount, page: res.data.page, totalPages: res.data.totalPages, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  fetchOrgOpportunities: async (page = 1, search) => {
    set({ isLoading: true, error: null })
    try {
      const res = await opportunitiesService.getByOrganization(page, 20, search)
      set({ opportunities: res.data.items, total: res.data.totalCount, page: res.data.page, totalPages: res.data.totalPages, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  createOpportunity: async (data) => {
    const res = await opportunitiesService.create(data)
    return res.data
  },

  updateOpportunity: async (id, data) => {
    await opportunitiesService.update(id, data)
  },

  changeStatus: async (id, status, closeReason) => {
    await opportunitiesService.changeStatus(id, status, closeReason)
  },

  changeSalesStage: async (id, salesStageId) => {
    await opportunitiesService.changeSalesStage(id, salesStageId)
  },

  changeRating: async (id, rating) => {
    await opportunitiesService.changeRating(id, rating)
  },

  setPage: (page) => set({ page }),

  reset: () => set({ opportunities: [], total: 0, page: 1, totalPages: 1, isLoading: false, error: null }),
}))
