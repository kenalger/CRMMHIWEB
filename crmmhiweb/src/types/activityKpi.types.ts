// Used to be a closed union ('Call' | 'Message' | 'Meeting'); now any string
// because organizations define their own activity types. The legacy three names
// are still common and will still flow through.
export type ActivityKpiType = string

export interface ActivityKpiResponse {
  id: number
  activityType: ActivityKpiType
  /** FK to the organization's ActivityType catalog. Renames update the displayed name automatically. */
  activityTypeId?: number | null
  targetActivityCount: number
  salesUserId: number
  salesUserName?: string | null
  organizationId: number
  assignedByUserId: number
  assignedByUserName?: string | null
  isDisabled: boolean
  createdAtUtc: string
  updatedAtUtc: string
}

export interface CreateActivityKpiRequest {
  activityType: ActivityKpiType
  targetActivityCount: number
  salesUserId: number
}

export interface UpdateActivityKpiRequest {
  targetActivityCount: number
  isDisabled: boolean
}

export interface KpiReportRow {
  kpiId: number
  salesUserId: number
  salesUserName: string
  activityType: ActivityKpiType
  target: number
  actual: number
  variance: number
  variancePercent: number
  attainmentPercent: number
}

export interface KpiReportResponse {
  rows: KpiReportRow[]
  totalTarget: number
  totalActual: number
  totalVariance: number
  /** UTC instant of the inclusive start of the report window (00:00 Asia/Manila). */
  windowStartUtc?: string
  /** UTC instant of the exclusive end of the report window. */
  windowEndUtc?: string
  /** Manila-local year the window starts in. */
  windowYear?: number
  /** Manila-local month-of-year (1–12) the window starts in. */
  windowMonth?: number
}

export interface ContactActivityReportRow {
  personId: string
  personName: string
  companyName?: string | null
  opportunityCount: number
  totalActivities: number
  // Legacy fixed buckets — kept for backward compat.
  callCount: number
  messageCount: number
  meetingCount: number
  /** Dynamic per-type breakdown. Keys are activity type names. */
  countsByType?: Record<string, number>
  lastActivityAtUtc?: string | null
}

export interface ContactActivityReportResponse {
  rows: ContactActivityReportRow[]
  totalContacts: number
  totalActivities: number
  /** Distinct activity type names that appeared in this report. */
  activityTypeNames?: string[]
}
