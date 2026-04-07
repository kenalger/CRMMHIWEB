import { create } from 'zustand'
import { itinerariesService } from '@/services/itinerariesService'
import { getErrorMessage } from '@/services/api'
import type { ItineraryResponse, CreateItineraryRequest, UpdateItineraryRequest } from '@/types/itinerary.types'

interface ItinerariesState {
  itineraries: ItineraryResponse[]
  total: number
  page: number
  totalPages: number
  isLoading: boolean
  error: string | null

  fetchItineraries: (page?: number, search?: string) => Promise<void>
  createItinerary: (data: CreateItineraryRequest) => Promise<ItineraryResponse>
  updateItinerary: (id: string, data: UpdateItineraryRequest) => Promise<void>
  changeStatus: (id: string, status: string) => Promise<void>
  deleteItinerary: (id: string) => Promise<void>
  setPage: (page: number) => void
  reset: () => void
}

export const useItinerariesStore = create<ItinerariesState>()((set) => ({
  itineraries: [],
  total: 0,
  page: 1,
  totalPages: 1,
  isLoading: false,
  error: null,

  fetchItineraries: async (page = 1, search) => {
    set({ isLoading: true, error: null })
    try {
      const res = await itinerariesService.getAll(page, 20, search)
      set({ itineraries: res.data.items, total: res.data.totalCount, page: res.data.page, totalPages: res.data.totalPages, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  createItinerary: async (data) => {
    const res = await itinerariesService.create(data)
    return res.data
  },

  updateItinerary: async (id, data) => {
    await itinerariesService.update(id, data)
  },

  changeStatus: async (id, status) => {
    await itinerariesService.changeStatus(id, status)
  },

  deleteItinerary: async (id) => {
    await itinerariesService.delete(id)
    set((state) => ({ itineraries: state.itineraries.filter((i) => i.id !== id) }))
  },

  setPage: (page) => set({ page }),

  reset: () => set({ itineraries: [], total: 0, page: 1, totalPages: 1, isLoading: false, error: null }),
}))
