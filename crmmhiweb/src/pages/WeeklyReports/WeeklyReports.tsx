import { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { format } from 'date-fns'
import {
  Mail,
  Loader2,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  ArrowUp,
  ArrowDown,
  Minus,
  CalendarRange,
} from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Skeleton } from '@/components/ui/skeleton'
import { useAuthStore } from '@/store/useAuthStore'
import { reportService } from '@/services/reportService'
import { getErrorMessage } from '@/services/api'
import { ROUTES } from '@/router/routes'
import type {
  WeeklyReportsResponse,
  TeamPerformanceReport,
  InactiveDealReport,
} from '@/types/report.types'

function fmt(amount: number) {
  return amount.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 2 })
}

function fmtCompact(amount: number) {
  return amount.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 })
}

export function WeeklyReports() {
  const user = useAuthStore((s) => s.user)
  const isAdmin = user?.role === 'Admin' || user?.role === 'CoAdmin' || user?.role === 'Supervisor'

  const [report, setReport] = useState<WeeklyReportsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [sendingWeekly, setSendingWeekly] = useState(false)
  const [sendingMonthly, setSendingMonthly] = useState(false)
  const [refreshing, setRefreshing] = useState(false)

  const fetchReport = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true)
    else setLoading(true)
    try {
      const { data } = await reportService.getWeeklyPreview()
      setReport(data)
    } catch (err) {
      toast.error('Failed to load report', { description: getErrorMessage(err) })
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  const handleSendWeekly = async () => {
    setSendingWeekly(true)
    try {
      const { data } = await reportService.sendWeeklyReport()
      if (data.message.toLowerCase().includes('failed')) {
        toast.warning('Partial Success', { description: data.message })
      } else {
        toast.success('Weekly Report Sent', { description: data.message })
      }
    } catch (err) {
      toast.error('Failed to send weekly', { description: getErrorMessage(err) })
    } finally {
      setSendingWeekly(false)
    }
  }

  const handleSendMonthly = async () => {
    setSendingMonthly(true)
    try {
      const { data } = await reportService.sendMonthlyReport()
      if (data.message.toLowerCase().includes('failed')) {
        toast.warning('Partial Success', { description: data.message })
      } else {
        toast.success('Monthly Report Sent', { description: data.message })
      }
    } catch (err) {
      toast.error('Failed to send monthly', { description: getErrorMessage(err) })
    } finally {
      setSendingMonthly(false)
    }
  }

  useEffect(() => { void fetchReport() }, [])

  const team = useMemo(
    () => (report?.teamPerformance ?? []).filter((t) => t.role !== 'Admin' && t.role !== 'Supervisor'),
    [report],
  )

  const dealsByRep = useMemo(() => {
    const groups = new Map<string, InactiveDealReport[]>()
    for (const d of report?.inactiveDeals ?? []) {
      const list = groups.get(d.owner) ?? []
      list.push(d)
      groups.set(d.owner, list)
    }
    return Array.from(groups.entries())
      .map(([owner, deals]) => ({ owner, deals: deals.sort((a, b) => b.value - a.value) }))
      .sort((a, b) => a.owner.localeCompare(b.owner))
  }, [report])

  if (!isAdmin) return <Navigate to={ROUTES.DASHBOARD} replace />
  if (loading) return <ReportSkeleton />
  if (!report) return (
    <div className="space-y-4 max-w-7xl">
      <PageHeader title="Weekly Report" description="No report data available." />
    </div>
  )

  const weekLabel = `${format(new Date(report.weekStart), 'MMM dd')} - ${format(new Date(report.weekEnd), 'MMM dd, yyyy')}`
  const inactiveValue = report.inactiveDeals.reduce((s, d) => s + d.value, 0)

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHeader
        title="Weekly Sales Report"
        description={`${report.organizationName} — ${weekLabel}`}
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => void fetchReport(true)} disabled={refreshing}>
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button size="sm" onClick={() => void handleSendWeekly()} disabled={sendingWeekly}>
              {sendingWeekly ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Mail className="h-4 w-4 mr-2" />}
              {sendingWeekly ? 'Sending...' : 'Email Weekly'}
            </Button>
            <Button size="sm" variant="secondary" onClick={() => void handleSendMonthly()} disabled={sendingMonthly}>
              {sendingMonthly ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CalendarRange className="h-4 w-4 mr-2" />}
              {sendingMonthly ? 'Sending...' : 'Email Monthly'}
            </Button>
          </div>
        }
      />

      {/* ── Summary cards with WoW deltas (Won Revenue removed) ─────────── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <SummaryCard
          label="Pipeline"
          value={fmtCompact(report.totalPipeline)}
          color="text-[#1F8EAA]"
          accent="bg-[#1F8EAA]"
          delta={report.hasComparison ? deltaText(report.totalPipeline, report.priorTotalPipeline) : null}
        />
        <SummaryCard
          label="Activities"
          value={String(report.totalActivities)}
          color="text-[#F7782A]"
          accent="bg-[#F7782A]"
          delta={report.hasComparison ? deltaText(report.totalActivities, report.priorTotalActivities) : null}
        />
        <SummaryCard
          label="New Contacts"
          value={String(report.totalNewContacts)}
          color="text-[#FBC324]"
          accent="bg-[#FBC324]"
          delta={report.hasComparison ? deltaText(report.totalNewContacts, report.priorTotalNewContacts) : null}
        />
      </div>

      {/* ── Week-over-Week comparison table (weekly only) ───────────────── */}
      {report.hasComparison && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Week-over-Week Comparison</CardTitle>
            <p className="text-xs text-muted-foreground">
              This week vs the prior 7-day window.
            </p>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Metric</TableHead>
                    <TableHead className="text-right">Last Week</TableHead>
                    <TableHead className="text-right">This Week</TableHead>
                    <TableHead className="text-right">Change</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <WoWRow metric="Pipeline" prior={fmtCompact(report.priorTotalPipeline)} current={fmtCompact(report.totalPipeline)} priorRaw={report.priorTotalPipeline} currentRaw={report.totalPipeline} />
                  <WoWRow metric="Activities" prior={String(report.priorTotalActivities)} current={String(report.totalActivities)} priorRaw={report.priorTotalActivities} currentRaw={report.totalActivities} />
                  <WoWRow metric="New Contacts" prior={String(report.priorTotalNewContacts)} current={String(report.totalNewContacts)} priorRaw={report.priorTotalNewContacts} currentRaw={report.totalNewContacts} />
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="team">
        <TabsList>
          <TabsTrigger value="team">Team Performance</TabsTrigger>
          <TabsTrigger value="inactive">Inactive Deals ({report.inactiveDeals.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="team">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Team Performance Breakdown</CardTitle>
              <p className="text-xs text-muted-foreground">
                Activity scorecard, revenue impact, and productivity per sales user.
              </p>
            </CardHeader>
            <CardContent>
              {team.length === 0 ? (
                <p className="py-8 text-center text-muted-foreground">No sales members in this organization.</p>
              ) : (
                <div className="space-y-6">
                  {team.map((m) => <TeamMemberBlock key={m.userId} m={m} />)}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inactive">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-red-500" />
                Inactive Deals — Top 3 per Sales Representative
              </CardTitle>
              <p className="text-xs text-muted-foreground">
                Open deals (not Won / not Lost) with no logged activity. Showing the top 3 by value per rep.
              </p>
            </CardHeader>
            <CardContent>
              {dealsByRep.length === 0 ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="h-10 w-10 mx-auto mb-3 text-emerald-500" />
                  <p className="font-semibold mb-1">All clear.</p>
                  <p className="text-sm text-muted-foreground">Every open deal has at least one logged activity.</p>
                </div>
              ) : (
                <>
                  <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3">
                    <p className="text-sm font-semibold text-red-900">
                      {report.inactiveDeals.length} inactive deal(s) · {fmtCompact(inactiveValue)} at risk
                    </p>
                    <p className="text-xs text-red-800/80">Top 3 per rep, ordered by value.</p>
                  </div>
                  <div className="space-y-5">
                    {dealsByRep.map((g) => (
                      <RepDealsBlock key={g.owner} owner={g.owner} deals={g.deals} />
                    ))}
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

      </Tabs>

      <p className="text-xs text-muted-foreground text-center pb-4">
        Generated at {format(new Date(report.generatedAtUtc), 'MMM dd, yyyy HH:mm')} UTC ·
        Period: <span className="font-medium">{report.periodLabel}</span>
      </p>
    </div>
  )
}


// ── Helpers ──────────────────────────────────────────────────────────────────

type DeltaInfo = { sign: 'up' | 'down' | 'flat' | 'new'; pctText: string }

function deltaText(current: number, prior: number): DeltaInfo {
  if (prior === 0 && current === 0) return { sign: 'flat', pctText: '—' }
  if (prior === 0 && current !== 0) return { sign: 'new', pctText: 'new' }
  const diff = current - prior
  const pct = (diff * 100) / prior
  const sign: DeltaInfo['sign'] = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat'
  const signed = `${diff >= 0 ? '+' : ''}${pct.toFixed(1)}%`
  return { sign, pctText: signed }
}

function SummaryCard({
  label, value, color, accent, delta,
}: {
  label: string
  value: string
  color: string
  accent: string
  delta: DeltaInfo | null
}) {
  return (
    <Card className="relative overflow-hidden border-border/60 shadow-sm">
      <div className={`absolute top-0 left-0 right-0 h-1 ${accent}`} />
      <CardContent className="pt-5 pb-5">
        <p className={`text-2xl font-bold ${color}`}>{value}</p>
        <p className="text-sm font-medium text-muted-foreground mt-1">{label}</p>
        {delta && (
          <div className="mt-2 text-xs flex items-center gap-1">
            <DeltaBadge sign={delta.sign} text={delta.pctText} />
            <span className="text-muted-foreground">vs last week</span>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function DeltaBadge({ sign, text }: { sign: DeltaInfo['sign']; text: string }) {
  if (sign === 'flat') return <span className="inline-flex items-center gap-0.5 text-muted-foreground"><Minus className="h-3 w-3" />{text}</span>
  if (sign === 'down') return <span className="inline-flex items-center gap-0.5 font-semibold text-[#F7782A]"><ArrowDown className="h-3 w-3" />{text}</span>
  return <span className="inline-flex items-center gap-0.5 font-semibold text-[#5BBB6A]"><ArrowUp className="h-3 w-3" />{text}</span>
}

function WoWRow({
  metric, prior, current, priorRaw, currentRaw,
}: {
  metric: string
  prior: string
  current: string
  priorRaw: number
  currentRaw: number
}) {
  const d = deltaText(currentRaw, priorRaw)
  return (
    <TableRow>
      <TableCell className="font-medium">{metric}</TableCell>
      <TableCell className="text-right text-muted-foreground">{prior}</TableCell>
      <TableCell className="text-right font-semibold">{current}</TableCell>
      <TableCell className="text-right">
        <DeltaBadge sign={d.sign} text={d.pctText} />
      </TableCell>
    </TableRow>
  )
}

// Period-actual cell (right side of the scorecard row). With a target, show
// "actual/target (xx.x%)"; without one, "actual (share%)". Target is pre-rated
// to the period by the backend (weekly = KPI × 7 ÷ 30, monthly = KPI as-is).
function scorecardCell(
  actual: number,
  target: number,
  attainmentPercent: number,
  sharePercent: number,
) {
  return target > 0
    ? `${actual}/${target} (${attainmentPercent.toFixed(1)}%)`
    : `${actual} (${sharePercent.toFixed(1)}%)`
}

// Lifetime cell (left side of the scorecard row). Shows "lifetime / monthlyKPI"
// when a monthly KPI is configured, otherwise just the lifetime count.
function totalCell(lifetimeActual: number, monthlyTarget: number) {
  return monthlyTarget > 0
    ? `${lifetimeActual} / ${monthlyTarget}`
    : `${lifetimeActual}`
}

// Attainment status badge — drives the urgency tag shown next to the
// aggregate KPI attainment line. Tiers match the email renderer.
function attainmentBadge(attainment: number): { icon: string; text: string; color: string } {
  if (attainment < 25)
    return { icon: '❗', text: 'Action Required (Immediate outreach surge needed)', color: '#dc2626' }
  if (attainment < 60)
    return { icon: '⚠️', text: 'Below Target (Increase activity to catch up)', color: '#F7782A' }
  if (attainment < 90)
    return { icon: '🟡', text: 'On Track (Keep momentum)', color: '#FBC324' }
  return { icon: '✅', text: 'Target Achieved', color: '#5BBB6A' }
}

function TeamMemberBlock({ m }: { m: TeamPerformanceReport }) {
  const badge = m.hasKpi ? attainmentBadge(m.overallKpiAttainmentPercent) : null
  return (
    <div className="border-l-4 border-primary/30 pl-4 py-1">
      <p className="font-bold text-base mb-2">{m.name}</p>

      {/* Activity Scorecard — dynamic per active ActivityType. Falls back to
          the legacy fixed Calls/Messages/Meetings if the dynamic list is empty. */}
      <p className="font-semibold text-sm mb-1">Activity Scorecard:</p>
      <ul className="pl-5 mb-2 text-sm leading-relaxed text-foreground space-y-0.5">
        {m.activityScorecard && m.activityScorecard.length > 0 ? (
          m.activityScorecard.map((s) => (
            <li key={s.activityTypeId ?? s.activityType}>
              <strong>{s.activityType}</strong> · Total: {totalCell(s.lifetimeActual, s.monthlyTarget)}
              {'    '}Weekly: {scorecardCell(s.actual, s.target, s.attainmentPercent, s.sharePercent)}
            </li>
          ))
        ) : (
          <>
            <li>Calls: {scorecardCell(m.calls, m.callsTarget, m.callsAttainmentPercent, m.callsSharePercent)}</li>
            <li>Messages: {scorecardCell(m.messages, m.messagesTarget, m.messagesAttainmentPercent, m.messagesSharePercent)}</li>
            <li>Meetings: {scorecardCell(m.meetings, m.meetingsTarget, m.meetingsAttainmentPercent, m.meetingsSharePercent)}</li>
          </>
        )}
      </ul>

      {/* KPI attainment line + status badge + calculation breakdown */}
      <div className="mb-3 text-sm">
        {m.hasKpi ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-block font-extrabold text-[#1F8EAA] bg-[#eaf6fa] px-2 py-0.5 rounded">
                KPI attainment: {m.overallKpiAttainmentPercent.toFixed(1)}% ({m.kpiTotalActual}/{m.kpiTotalTarget})
              </span>
              {badge ? (
                <span className="font-bold text-xs" style={{ color: badge.color }}>
                  {badge.icon} {badge.text}
                </span>
              ) : null}
            </div>
            <p className="mt-1 text-xs italic text-muted-foreground leading-snug">
              <span className="not-italic font-semibold text-foreground/70">How it's calculated:</span>{' '}
              {m.kpiTotalActual} total activities ÷ ({m.kpiMonthlyTargetTotal} monthly KPI × {m.kpiAttainmentDayOfMonth} days ÷ 30 = {m.kpiTotalTarget})
              <span className="ml-1 not-italic font-extrabold text-base align-middle" style={{ color: badge?.color }}>
                = {m.overallKpiAttainmentPercent.toFixed(1)}%
              </span>
            </p>
          </>
        ) : (
          <span className="italic text-muted-foreground font-medium">No KPI assigned</span>
        )}
      </div>

      <ul className="list-disc pl-5 space-y-1.5 text-sm leading-relaxed text-foreground">
        <li>
          <span className="font-semibold">Revenue Impact:</span>{' '}
          Lost: {fmt(m.lostRevenue)} ({m.lostShareOfTeamPercent.toFixed(1)}%),{' '}
          Pipeline: {fmt(m.openPipeline)} ({m.pipelineShareOfTeamPercent.toFixed(1)}%).
        </li>
        <li>
          <span className="font-semibold">Productivity:</span>{' '}
          New Contacts: {m.newContacts}, New Prospects: {m.newProspects}, Tasks Completed: {m.tasksCompleted}.
        </li>
      </ul>
    </div>
  )
}

function RepDealsBlock({ owner, deals }: { owner: string; deals: InactiveDealReport[] }) {
  return (
    <div>
      <p className="font-semibold mb-2">{owner}</p>
      <div className="rounded-md border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Deal</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead className="text-right">Value</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Latest Movement</TableHead>
              <TableHead className="text-right">Variance</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deals.map((d) => {
              const stale = d.daysSinceMovement > 7
              const color = stale ? 'text-[#F7782A]' : 'text-[#5BBB6A]'
              return (
                <TableRow key={d.dealId}>
                  <TableCell className="font-medium">{d.dealName}</TableCell>
                  <TableCell className="text-muted-foreground">{d.contact}</TableCell>
                  <TableCell className="text-right font-medium">{fmtCompact(d.value)}</TableCell>
                  <TableCell className="text-muted-foreground">{format(new Date(d.createdDate), 'MMM dd, yyyy')}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {d.lastMovementDate
                      ? format(new Date(d.lastMovementDate), 'MMM dd, yyyy')
                      : <span className="text-red-500 text-xs font-medium">Never</span>}
                  </TableCell>
                  <TableCell className={`text-right font-bold ${color}`}>
                    {stale ? '🔴' : '🟢'} {d.daysSinceMovement} days
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}

function ReportSkeleton() {
  return (
    <div className="space-y-6 max-w-7xl">
      <div className="flex items-start justify-between mb-4">
        <div className="space-y-2">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-48" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-9 w-32" />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}><CardContent className="pt-5"><Skeleton className="h-7 w-32 mb-2" /><Skeleton className="h-4 w-20 mb-2" /><Skeleton className="h-3 w-28" /></CardContent></Card>
        ))}
      </div>
      <Card>
        <CardContent className="pt-5 space-y-5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-2 border-l-4 border-primary/20 pl-4 py-1">
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-11/12" />
              <Skeleton className="h-4 w-9/12" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
