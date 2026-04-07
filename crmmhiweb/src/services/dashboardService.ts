import { api } from './api'
import type { DashboardSummary, InsightsResponse, MyDataResponse } from '@/types/dashboard.types'
import type { ActivityItem } from '@/types/activity.types'

export const dashboardService = {
  getSummary: () =>
    api.get<DashboardSummary>('/api/dashboard/summary'),

  getMyData: () =>
    api.get<MyDataResponse>('/api/dashboard/my-data'),

  getInsights: (startDate?: string, endDate?: string) => {
    const params: Record<string, string> = {}
    if (startDate) params.startDate = startDate
    if (endDate) params.endDate = endDate
    return api.get<InsightsResponse>('/api/dashboard/insights', { params })
  },

  getRecentActivity: (limit = 5) =>
    api.get<ActivityItem[]>('/api/activity/recent', { params: { limit: String(limit) } }),
}
