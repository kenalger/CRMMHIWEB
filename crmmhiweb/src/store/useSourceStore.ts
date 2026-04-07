import { create } from 'zustand'
import { sourceService } from '@/services/sourceService'
import { getErrorMessage } from '@/services/api'
import type { SourceResponse, CreateSourceRequest, UpdateSourceRequest } from '@/types/source.types'

interface SourceState {
  sources: SourceResponse[]
  isLoading: boolean
  error: string | null

  fetchSources: () => Promise<void>
  createSource: (data: CreateSourceRequest) => Promise<void>
  updateSource: (id: number, data: UpdateSourceRequest) => Promise<void>
  deleteSource: (id: number) => Promise<void>
  reset: () => void
}

export const useSourceStore = create<SourceState>()((set) => ({
  sources: [],
  isLoading: false,
  error: null,

  fetchSources: async () => {
    set({ isLoading: true, error: null })
    try {
      const res = await sourceService.getAll()
      set({ sources: res.data, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  createSource: async (data) => {
    const res = await sourceService.create(data)
    set((state) => ({ sources: [...state.sources, res.data] }))
  },

  updateSource: async (id, data) => {
    const res = await sourceService.update(id, data)
    set((state) => ({
      sources: state.sources.map((s) => (s.id === id ? res.data : s)),
    }))
  },

  deleteSource: async (id) => {
    await sourceService.delete(id)
    set((state) => ({ sources: state.sources.filter((s) => s.id !== id) }))
  },

  reset: () => set({ sources: [], isLoading: false, error: null }),
}))
