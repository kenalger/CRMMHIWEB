import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { Phone, MessageSquare, CalendarDays } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useAuthStore } from '@/store/useAuthStore'
import { useActivityTypeStore } from '@/store/useActivityTypeStore'
import { activityKpiService } from '@/services/activityKpiService'
import { getErrorMessage } from '@/services/api'
import type {
  ActivityKpiResponse,
  ActivityKpiType,
  KpiReportResponse,
} from '@/types/activityKpi.types'

const ActivityIcon = ({ type }: { type: ActivityKpiType }) => {
  if (type === 'Call') return <Phone className="h-4 w-4" />
  if (type === 'Message') return <MessageSquare className="h-4 w-4" />
  return <CalendarDays className="h-4 w-4" />
}

export function KpiReports() {
  const user = useAuthStore((s) => s.user)
  const activeActivityTypes = useActivityTypeStore((s) => s.active)
  const fetchActiveActivityTypes = useActivityTypeStore((s) => s.fetchActive)

  const [report, setReport] = useState<KpiReportResponse | null>(null)
  const [kpis, setKpis] = useState<ActivityKpiResponse[]>([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => { void fetchActiveActivityTypes() }, [fetchActiveActivityTypes])

  useEffect(() => {
    const load = async () => {
      setIsLoading(true)
      try {
        // /me restricts to current user; report on the backend also restricts
        // non-admins to self, but we explicitly pass salesUserId so admins also
        // see only their own data here.
        const reportRes = await activityKpiService.getReport(
          user?.id ? { salesUserId: user.id } : {},
        )
        setReport(reportRes.data)
        const mineRes = await activityKpiService.getMine()
        setKpis(mineRes.data)
      } catch (error) {
        toast.error(getErrorMessage(error))
      } finally {
        setIsLoading(false)
      }
    }
    void load()
  }, [user?.id])

  const totals = useMemo(() => {
    if (!report) return { target: 0, actual: 0, variance: 0 }
    return {
      target: report.totalTarget,
      actual: report.totalActual,
      variance: report.totalVariance,
    }
  }, [report])

  // Activity type tiles = org's active types that ALSO have at least one
  // active KPI assigned to the current user. Types not in use don't appear.
  const displayTypes = useMemo<string[]>(() => {
    const activeKpis = kpis.filter((k) => !k.isDisabled)
    if (activeKpis.length === 0) return []
    const usedIds = new Set<number>()
    const usedNames = new Set<string>()
    for (const k of activeKpis) {
      if (k.activityTypeId) usedIds.add(k.activityTypeId)
      usedNames.add(k.activityType.toLowerCase())
    }
    return activeActivityTypes
      .filter((t) => usedIds.has(t.id) || usedNames.has(t.name.toLowerCase()))
      .map((t) => t.name)
  }, [activeActivityTypes, kpis])

  const varianceBadge = (v: number) => {
    const positive = v >= 0
    return (
      <Badge
        className={
          positive
            ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
            : 'bg-rose-100 text-rose-700 border border-rose-200'
        }
      >
        {positive ? '+' : ''}
        {v}
      </Badge>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My KPI Report"
        description="Your assigned activity targets and progress with variance"
      />

      {/* Summary cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total target</CardDescription>
            <CardTitle className="text-3xl">{totals.target}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total actual</CardDescription>
            <CardTitle className="text-3xl">{totals.actual}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total variance</CardDescription>
            <CardTitle
              className={
                totals.variance >= 0
                  ? 'text-3xl text-emerald-600'
                  : 'text-3xl text-rose-600'
              }
            >
              {totals.variance >= 0 ? '+' : ''}
              {totals.variance}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Variance grouped per activity type */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">KPI Variance Report</CardTitle>
          <CardDescription>
            Variance = Actual − Target. Attainment = Actual ÷ Target.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : !report || report.rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No KPIs assigned to you yet.
            </p>
          ) : (
            <div className="rounded-lg border bg-card p-4 shadow-sm">
              <div className="text-sm font-semibold mb-3">
                {user ? `${user.firstName} ${user.lastName}` : 'You'}
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                {displayTypes.map((type) => {
                  const row = report.rows.find(
                    (r) => r.activityType.toLowerCase() === type.toLowerCase(),
                  )
                  return (
                    <div
                      key={type}
                      className="rounded-md border bg-muted/30 p-3 flex items-start justify-between gap-3"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-sm font-medium">
                          <ActivityIcon type={type} />
                          {type}
                        </div>
                        {row ? (
                          <>
                            <div className="mt-1 text-xs text-muted-foreground">
                              Target {row.target} · Actual {row.actual}
                            </div>
                            <div className="mt-2 flex items-center gap-2">
                              <Progress
                                value={Math.min(row.attainmentPercent, 100)}
                                className="h-2 flex-1"
                              />
                              <span className="text-xs text-muted-foreground w-10 text-right">
                                {row.attainmentPercent.toFixed(0)}%
                              </span>
                            </div>
                          </>
                        ) : (
                          <div className="mt-1 text-xs text-muted-foreground italic">
                            No KPI assigned
                          </div>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">
                          Variance
                        </div>
                        {row ? (
                          varianceBadge(row.variance)
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* My KPIs list */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">My Assigned KPIs</CardTitle>
          <CardDescription>KPIs that have been assigned to you.</CardDescription>
        </CardHeader>
        <CardContent>
          {kpis.length === 0 ? (
            <p className="text-sm text-muted-foreground">No KPIs assigned.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Activity</TableHead>
                  <TableHead className="text-right">Target</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assigned by</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {kpis.map((k) => (
                  <TableRow key={k.id}>
                    <TableCell>
                      <span className="inline-flex items-center gap-2">
                        <ActivityIcon type={k.activityType} />
                        {k.activityType}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {k.targetActivityCount}
                    </TableCell>
                    <TableCell>
                      {k.isDisabled ? (
                        <Badge variant="secondary">Disabled</Badge>
                      ) : (
                        <Badge className="bg-emerald-100 text-emerald-700 border border-emerald-200">
                          Active
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {k.assignedByUserName ?? `User #${k.assignedByUserId}`}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
