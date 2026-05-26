import { create } from 'zustand'
import { tasksService } from '@/services/tasksService'
import { getErrorMessage } from '@/services/api'
import type { TaskResponse, CreateTaskRequest, UpdateTaskRequest } from '@/types/task.types'

interface TasksState {
  tasks: TaskResponse[]
  total: number
  page: number
  totalPages: number
  isLoading: boolean
  error: string | null

  fetchTasks: (page?: number, search?: string) => Promise<void>
  createTask: (data: CreateTaskRequest) => Promise<TaskResponse>
  updateTask: (id: number, data: UpdateTaskRequest) => Promise<void>
  changeStatus: (id: number, status: string) => Promise<void>
  deleteTask: (id: number) => Promise<void>
  reassignTask: (id: number, newOwnerUserId: number) => Promise<TaskResponse>
  setPage: (page: number) => void
  reset: () => void
}

export const useTasksStore = create<TasksState>()((set) => ({
  tasks: [],
  total: 0,
  page: 1,
  totalPages: 1,
  isLoading: false,
  error: null,

  fetchTasks: async (page = 1, search) => {
    set({ isLoading: true, error: null })
    try {
      const res = await tasksService.getAll(page, 20, search)
      set({ tasks: res.data.items, total: res.data.totalCount, page: res.data.page, totalPages: res.data.totalPages, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  createTask: async (data) => {
    const res = await tasksService.create(data)
    return res.data
  },

  updateTask: async (id, data) => {
    await tasksService.update(id, data)
  },

  changeStatus: async (id, status) => {
    await tasksService.changeStatus(id, status)
  },

  deleteTask: async (id) => {
    await tasksService.delete(id)
    set((state) => ({ tasks: state.tasks.filter((t) => t.id !== id) }))
  },

  reassignTask: async (id, newOwnerUserId) => {
    const res = await tasksService.reassign(id, { newOwnerUserId })
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? res.data : t)),
    }))
    return res.data
  },

  setPage: (page) => set({ page }),

  reset: () => set({ tasks: [], total: 0, page: 1, totalPages: 1, isLoading: false, error: null }),
}))
