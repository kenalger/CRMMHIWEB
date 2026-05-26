// ── Report 1: Team Performance Breakdown ─────────────────────────────────────

export interface ActivityKpiAttainment {
  activityType: string // Call / Message / Meeting (legacy default) or any org-defined name
  target: number
  actual: number
  attainmentPercent: number
}

/**
 * One row in the per-rep dynamic activity scorecard.
 * Emitted by the backend per active organization-defined ActivityType.
 */
export interface TeamActivityScorecardEntry {
  activityType: string
  activityTypeId?: number | null
  category?: string | null
  actual: number
  target: number
  /** Full monthly KPI target (unadjusted). Used against lifetimeActual on the
   *  left side of the scorecard. 0 when no KPI is assigned. */
  monthlyTarget: number
  /** Lifetime count of this activity type by the rep (no time filter). */
  lifetimeActual: number
  /** actual / target × 100 (1 decimal). 0 when no target. */
  attainmentPercent: number
  /** actual / team-actual × 100 (1 decimal). Used when no target is set. */
  sharePercent: number
}

export interface TeamPerformanceReport {
  userId: number
  name: string
  role: string

  // 1. Activity Scorecard
  calls: number
  messages: number
  meetings: number
  // Per-type targets pulled from this rep's ActivityKpis (0 when not assigned).
  callsTarget: number
  messagesTarget: number
  meetingsTarget: number
  // Per-type attainment (actual/target × 100). 0 when target is 0.
  callsAttainmentPercent: number
  messagesAttainmentPercent: number
  meetingsAttainmentPercent: number
  callsSharePercent: number
  messagesSharePercent: number
  meetingsSharePercent: number
  // Overall KPI attainment uses total activities of any type ÷ sum of all KPI targets.
  overallKpiAttainmentPercent: number
  hasKpi: boolean
  kpiTotalTarget: number
  kpiTotalActual: number
  /** Sum of monthly KPI targets (unadjusted) — used in the attainment breakdown. */
  kpiMonthlyTargetTotal: number
  /** Day-of-month used as the multiplier when pro-rating the monthly KPI. */
  kpiAttainmentDayOfMonth: number
  kpis: ActivityKpiAttainment[]
  /**
   * Dynamic activity scorecard — one entry per active organization-defined
   * ActivityType. New consumers should iterate this array. Falls back to the
   * legacy calls/messages/meetings fields when the array is empty.
   */
  activityScorecard: TeamActivityScorecardEntry[]

  // 2. Revenue Impact
  wonRevenue: number
  lostRevenue: number
  openPipeline: number
  wonShareOfTeamPercent: number
  lostShareOfTeamPercent: number
  pipelineShareOfTeamPercent: number

  // 3. Productivity
  newContacts: number
  newProspects: number
  tasksCompleted: number
}

// ── Report 2: Inactive / Stalled Deals (top 3 per sales rep, with movement variance)

export interface InactiveDealReport {
  dealId: string
  dealName: string
  ownerUserId: number
  owner: string
  /** Related contact full name; falls back to company name; "—" when neither is set. */
  contact: string
  value: number
  createdDate: string
  lastActivityDate: string | null
  activityCount: number
  status: string
  /** Most recent OpportunityHistory.CreatedAtUtc, null when no history. */
  lastMovementDate: string | null
  daysSinceMovement: number
}

// ── Wrapper returned by /api/reports/weekly/preview ──────────────────────────

export interface WeeklyReportsResponse {
  organizationName: string
  weekStart: string
  weekEnd: string
  generatedAtUtc: string

  // Period info — "weekly" (with WoW comparison) or "monthly" (month-to-date)
  periodKey: 'weekly' | 'monthly'
  periodLabel: string

  // Vant Statistical Report — top-of-email summary metrics
  totalPipeline: number
  totalWonRevenue: number
  totalActivities: number
  totalNewContacts: number

  // Week-over-week comparison (only when periodKey === 'weekly')
  hasComparison: boolean
  priorTotalPipeline: number
  priorTotalWonRevenue: number
  priorTotalActivities: number
  priorTotalNewContacts: number

  teamPerformance: TeamPerformanceReport[]
  inactiveDeals: InactiveDealReport[]

  // Movement of Sales Representative (history-derived)
  movementCount: number
  stageChanges: number
}
