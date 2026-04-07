import { create } from 'zustand'
import { dashboardService } from '@/services/dashboardService'
import { getErrorMessage } from '@/services/api'
import type { DashboardSummary, InsightsResponse, MyDataResponse } from '@/types/dashboard.types'
import type { ActivityItem } from '@/types/activity.types'

interface DashboardState {
  summary: DashboardSummary | null
  myData: MyDataResponse | null
  insights: InsightsResponse | null
  recentActivity: ActivityItem[]
  isLoading: boolean
  error: string | null

  fetchSummary: () => Promise<void>
  fetchMyData: () => Promise<void>
  fetchInsights: (startDate?: string, endDate?: string) => Promise<void>
  fetchRecentActivity: (limit?: number) => Promise<void>
  reset: () => void
}

export const useDashboardStore = create<DashboardState>()((set) => ({
  summary: null,
  myData: null,
  insights: null,
  recentActivity: [],
  isLoading: false,
  error: null,

  fetchSummary: async () => {
    set({ isLoading: true, error: null })
    try {
      const res = await dashboardService.getSummary()
      set({ summary: res.data, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  fetchMyData: async () => {
    try {
      const res = await dashboardService.getMyData()
      set({ myData: res.data })
    } catch (error) {
      set({ error: getErrorMessage(error) })
    }
  },

  fetchInsights: async (startDate?: string, endDate?: string) => {
    set({ isLoading: true, error: null })
    try {
      const res = await dashboardService.getInsights(startDate, endDate)
      set({ insights: res.data, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  fetchRecentActivity: async (limit?: number) => {
    try {
      const res = await dashboardService.getRecentActivity(limit)
      set({ recentActivity: res.data })
    } catch (error) {
      set({ error: getErrorMessage(error) })
    }
  },

  reset: () => set({ summary: null, myData: null, insights: null, recentActivity: [], isLoading: false, error: null }),
}))
