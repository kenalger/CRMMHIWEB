import { create } from 'zustand'
import { peopleService } from '@/services/peopleService'
import { getErrorMessage } from '@/services/api'
import type { PersonResponse, CreatePersonRequest, UpdatePersonRequest } from '@/types/person.types'

interface PeopleState {
  people: PersonResponse[]
  total: number
  page: number
  totalPages: number
  isLoading: boolean
  error: string | null

  fetchPeople: (page?: number, search?: string, status?: string, sourceId?: string) => Promise<void>
  fetchMyContacts: (page?: number, search?: string, status?: string, sourceId?: string) => Promise<void>
  createPerson: (data: CreatePersonRequest) => Promise<PersonResponse>
  updatePerson: (id: string, data: UpdatePersonRequest) => Promise<void>
  changeStatus: (id: string, status: string) => Promise<void>
  setPage: (page: number) => void
  reset: () => void
}

export const usePeopleStore = create<PeopleState>()((set) => ({
  people: [],
  total: 0,
  page: 1,
  totalPages: 1,
  isLoading: false,
  error: null,

  fetchPeople: async (page = 1, search, status, sourceId) => {
    set({ isLoading: true, error: null })
    try {
      const res = await peopleService.getAll(page, 20, search, status, sourceId)
      set({ people: res.data.items, total: res.data.totalCount, page: res.data.page, totalPages: res.data.totalPages, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  fetchMyContacts: async (page = 1, search, status, sourceId) => {
    set({ isLoading: true, error: null })
    try {
      const res = await peopleService.getMyContacts(page, 20, search, status, sourceId)
      set({ people: res.data.items, total: res.data.totalCount, page: res.data.page, totalPages: res.data.totalPages, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  createPerson: async (data) => {
    const res = await peopleService.create(data)
    return res.data
  },

  updatePerson: async (id, data) => {
    await peopleService.update(id, data)
  },

  changeStatus: async (id, status) => {
    await peopleService.changeStatus(id, status)
  },

  setPage: (page) => set({ page }),

  reset: () => set({ people: [], total: 0, page: 1, totalPages: 1, isLoading: false, error: null }),
}))
