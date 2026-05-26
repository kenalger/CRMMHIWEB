import { api } from './api'
import type { WeeklyReportsResponse } from '@/types/report.types'

// Report endpoints can be slow — multiple DB queries + email delivery
const REPORT_TIMEOUT = 120_000

export const reportService = {
  // Weekly (last 7 days, with WoW comparison)
  getWeeklyPreview: () =>
    api.get<WeeklyReportsResponse>('/api/reports/weekly/preview', { timeout: REPORT_TIMEOUT }),
  sendWeeklyReport: () =>
    api.post<{ message: string }>('/api/reports/weekly/send', undefined, { timeout: REPORT_TIMEOUT }),

  // Monthly (month-to-date, accumulated)
  getMonthlyPreview: () =>
    api.get<WeeklyReportsResponse>('/api/reports/monthly/preview', { timeout: REPORT_TIMEOUT }),
  sendMonthlyReport: () =>
    api.post<{ message: string }>('/api/reports/monthly/send', undefined, { timeout: REPORT_TIMEOUT }),
}
