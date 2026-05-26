import { create } from 'zustand'
import { peopleService } from '@/services/peopleService'
import { getErrorMessage } from '@/services/api'
import type { PersonResponse, CreatePersonRequest, UpdatePersonRequest } from '@/types/person.types'

interface PeopleState {
  people: PersonResponse[]
  total: number
  page: number
  pageSize: number
  totalPages: number
  isLoading: boolean
  error: string | null

  fetchPeople: (page?: number, search?: string, status?: string, sourceId?: string, pageSize?: number, unowned?: boolean) => Promise<void>
  fetchMyContacts: (page?: number, search?: string, status?: string, sourceId?: string, pageSize?: number, unowned?: boolean) => Promise<void>
  createPerson: (data: CreatePersonRequest) => Promise<PersonResponse>
  updatePerson: (id: string, data: UpdatePersonRequest) => Promise<void>
  changeStatus: (id: string, status: string) => Promise<void>
  reassign: (id: string, newOwnerUserId: number | null) => Promise<void>
  setPage: (page: number) => void
  setPageSize: (pageSize: number) => void
  reset: () => void
}

export const usePeopleStore = create<PeopleState>()((set, get) => ({
  people: [],
  total: 0,
  page: 1,
  pageSize: 20,
  totalPages: 1,
  isLoading: false,
  error: null,

  fetchPeople: async (page = 1, search, status, sourceId, pageSize, unowned = false) => {
    const size = pageSize ?? get().pageSize
    set({ isLoading: true, error: null, pageSize: size })
    try {
      const res = await peopleService.getAll(page, size, search, status, sourceId, unowned)
      set({ people: res.data.items, total: res.data.totalCount, page: res.data.page, pageSize: res.data.pageSize, totalPages: res.data.totalPages, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  fetchMyContacts: async (page = 1, search, status, sourceId, pageSize, unowned = false) => {
    const size = pageSize ?? get().pageSize
    set({ isLoading: true, error: null, pageSize: size })
    try {
      const res = await peopleService.getMyContacts(page, size, search, status, sourceId, unowned)
      set({ people: res.data.items, total: res.data.totalCount, page: res.data.page, pageSize: res.data.pageSize, totalPages: res.data.totalPages, isLoading: false })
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

  reassign: async (id, newOwnerUserId) => {
    await peopleService.reassign(id, newOwnerUserId)
  },

  setPage: (page) => set({ page }),

  setPageSize: (pageSize) => set({ pageSize }),

  reset: () => set({ people: [], total: 0, page: 1, pageSize: 20, totalPages: 1, isLoading: false, error: null }),
}))
