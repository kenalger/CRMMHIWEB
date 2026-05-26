import { create } from 'zustand'
import { salesStageService } from '@/services/salesStageService'
import { getErrorMessage } from '@/services/api'
import type { SalesStageResponse, CreateSalesStageRequest, UpdateSalesStageRequest } from '@/types/salesStage.types'

interface SalesStageState {
  stages: SalesStageResponse[]
  isLoading: boolean
  error: string | null

  fetchStages: (search?: string) => Promise<void>
  createStage: (data: CreateSalesStageRequest) => Promise<void>
  updateStage: (id: number, data: UpdateSalesStageRequest) => Promise<void>
  reorderStages: (stageIds: number[]) => Promise<void>
  deleteStage: (id: number) => Promise<void>
  reset: () => void
}

export const useSalesStageStore = create<SalesStageState>()((set) => ({
  stages: [],
  isLoading: false,
  error: null,

  fetchStages: async (search?: string) => {
    set({ isLoading: true, error: null })
    try {
      const res = await salesStageService.getAll(search)
      set({ stages: res.data, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  createStage: async (data) => {
    const res = await salesStageService.create(data)
    set((state) => ({ stages: [...state.stages, res.data] }))
  },

  updateStage: async (id, data) => {
    const res = await salesStageService.update(id, data)
    set((state) => ({
      stages: state.stages.map((s) => (s.id === id ? res.data : s)),
    }))
  },

  reorderStages: async (stageIds) => {
    await salesStageService.reorder(stageIds)
    const res = await salesStageService.getAll()
    set({ stages: res.data })
  },

  deleteStage: async (id) => {
    await salesStageService.delete(id)
    set((state) => ({ stages: state.stages.filter((s) => s.id !== id) }))
  },

  reset: () => set({ stages: [], isLoading: false, error: null }),
}))
