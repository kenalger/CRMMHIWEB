import { create } from 'zustand'
import { opportunitiesService, type OpportunityListFilters } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import type {
  OpportunityResponse,
  CreateOpportunityRequest,
  UpdateOpportunityRequest,
} from '@/types/opportunity.types'

export type OpportunityScope = 'mine' | 'all' | 'released'

interface OpportunitiesState {
  opportunities: OpportunityResponse[]
  total: number
  totalAmount: number
  page: number
  pageSize: number
  totalPages: number
  isLoading: boolean
  error: string | null

  fetchOpportunities: (scope: OpportunityScope, page?: number, filters?: OpportunityListFilters, pageSize?: number) => Promise<void>
  createOpportunity: (data: CreateOpportunityRequest) => Promise<OpportunityResponse>
  updateOpportunity: (id: string, data: UpdateOpportunityRequest) => Promise<void>
  changeStatus: (id: string, status: string, closeReason?: string) => Promise<void>
  changeSalesStage: (id: string, salesStageId: number | null) => Promise<void>
  changeRating: (id: string, rating: string) => Promise<void>
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
  reset: () => void
}

export const useOpportunitiesStore = create<OpportunitiesState>()((set, get) => ({
  opportunities: [],
  total: 0,
  totalAmount: 0,
  page: 1,
  pageSize: 20,
  totalPages: 1,
  isLoading: false,
  error: null,

  fetchOpportunities: async (scope, page = 1, filters, pageSize) => {
    const size = pageSize ?? get().pageSize
    set({ isLoading: true, error: null, pageSize: size })
    try {
      // The "Released" tab is available to every member, so it hits the
      // user-scoped endpoint and adds released=true. Admins viewing released
      // through /by-organization see the same data — the backend filters by
      // IsReleased regardless of the entry point.
      const isReleased = scope === 'released'
      const merged = isReleased ? { ...(filters ?? {}), released: true } : filters
      const fetcher = scope === 'all'
        ? opportunitiesService.getByOrganization
        : opportunitiesService.getByOrganizationAndUser
      const res = await fetcher(page, size, merged)
      set({
        opportunities: res.data.items,
        total: res.data.totalCount,
        totalAmount: res.data.totalAmount ?? 0,
        page: res.data.page,
        pageSize: res.data.pageSize,
        totalPages: res.data.totalPages,
        isLoading: false,
      })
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

  setPageSize: (pageSize) => set({ pageSize }),

  reset: () => set({ opportunities: [], total: 0, totalAmount: 0, page: 1, pageSize: 20, totalPages: 1, isLoading: false, error: null }),
}))
