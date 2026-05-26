import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Phone, MessageSquare, CalendarDays, Trash2, Pencil, Building2, User as UserIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useAuthStore } from '@/store/useAuthStore'
import { useOrganizationStore } from '@/store/useOrganizationStore'
import { useActivityTypeStore } from '@/store/useActivityTypeStore'
import { activityKpiService } from '@/services/activityKpiService'
import { getErrorMessage } from '@/services/api'
import { ROUTES } from '@/router/routes'
import type {
  ActivityKpiResponse,
  ActivityKpiType,
  ContactActivityReportResponse,
  KpiReportResponse,
  KpiReportRow,
} from '@/types/activityKpi.types'

// Per-type icon for the legacy three; everything else falls back to a calendar icon.
const ActivityIcon = ({ type }: { type: ActivityKpiType }) => {
  if (type === 'Call') return <Phone className="h-3.5 w-3.5" />
  if (type === 'Message') return <MessageSquare className="h-3.5 w-3.5" />
  return <CalendarDays className="h-3.5 w-3.5" />
}

interface UserGroup {
  userId: number
  name: string
  rowsByType: Record<string, KpiReportRow>
}

const MONTH_LABELS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/**
 * Returns the current Manila (UTC+8) calendar year + month-of-year.
 * Independent of the browser's local timezone — derived from the UTC clock
 * plus a +8h offset, matching the backend's Asia/Manila boundary.
 */
function getCurrentManilaMonth(): { year: number; month: number } {
  const nowUtc = new Date()
  const manilaMs = nowUtc.getTime() + 8 * 60 * 60 * 1000
  const manila = new Date(manilaMs)
  return { year: manila.getUTCFullYear(), month: manila.getUTCMonth() + 1 }
}

/**
 * Inclusive `yyyy-MM-dd` bounds for the given Manila calendar month.
 * The backend treats these as Manila-local dates and re-anchors at 00:00 +08:00.
 */
function manilaMonthRange(year: number, month: number): { from: string; to: string } {
  const pad = (n: number) => String(n).padStart(2, '0')
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
  return {
    from: `${year}-${pad(month)}-01`,
    to: `${year}-${pad(month)}-${pad(lastDay)}`,
  }
}

const formSchema = z.object({
  salesUserId: z.string().min(1, 'Pick a sales user'),
  activityType: z.string().min(1, 'Pick an activity type'),
  targetActivityCount: z
    .string()
    .min(1, 'Required')
    .refine((v) => Number(v) >= 1, 'Must be at least 1'),
})
type FormValues = z.infer<typeof formSchema>

const editSchema = z.object({
  targetActivityCount: z
    .string()
    .min(1, 'Required')
    .refine((v) => Number(v) >= 1, 'Must be at least 1'),
})
type EditValues = z.infer<typeof editSchema>

export function KpiReportsTeam() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const isAdmin = user?.role === 'Admin' || user?.role === 'CoAdmin' || user?.role === 'Supervisor'
  const { members, fetchMembers } = useOrganizationStore()
  const activeActivityTypes = useActivityTypeStore((s) => s.active)
  const fetchActiveActivityTypes = useActivityTypeStore((s) => s.fetchActive)

  const initialMonth = useMemo(getCurrentManilaMonth, [])
  const [selectedYear, setSelectedYear] = useState<number>(initialMonth.year)
  const [selectedMonth, setSelectedMonth] = useState<number>(initialMonth.month)

  const [report, setReport] = useState<KpiReportResponse | null>(null)
  const [kpis, setKpis] = useState<ActivityKpiResponse[]>([])
  const [contactReport, setContactReport] = useState<ContactActivityReportResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isAssignOpen, setIsAssignOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmDisable, setConfirmDisable] = useState<ActivityKpiResponse | null>(null)
  const [editKpi, setEditKpi] = useState<ActivityKpiResponse | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      salesUserId: '',
      activityType: '',
      targetActivityCount: '10',
    },
  })

  const editForm = useForm<EditValues>({
    resolver: zodResolver(editSchema),
    defaultValues: { targetActivityCount: '10' },
  })

  // Block non-admins from this page
  useEffect(() => {
    if (user && !isAdmin) {
      toast.error('Only Admin and Co-Admin can view team KPI reports.')
      navigate(ROUTES.KPI_REPORTS, { replace: true })
    }
  }, [user, isAdmin, navigate])

  useEffect(() => {
    if (isAdmin && members.length === 0) void fetchMembers()
  }, [isAdmin, members.length, fetchMembers])

  useEffect(() => {
    if (isAdmin) void fetchActiveActivityTypes()
  }, [isAdmin, fetchActiveActivityTypes])

  // Default-select the first active type once they load.
  useEffect(() => {
    if (activeActivityTypes.length > 0 && !form.getValues('activityType')) {
      form.setValue('activityType', activeActivityTypes[0].name)
    }
  }, [activeActivityTypes, form])

  const loadAll = async (year: number, month: number) => {
    setIsLoading(true)
    try {
      const { from, to } = manilaMonthRange(year, month)
      const [reportRes, kpisRes, contactsRes] = await Promise.all([
        activityKpiService.getReport({ from, to }),
        activityKpiService.getAll(undefined, true),
        activityKpiService.getContactActivityReport({ from, to }),
      ])
      setReport(reportRes.data)
      setKpis(kpisRes.data)
      setContactReport(contactsRes.data)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isAdmin) void loadAll(selectedYear, selectedMonth)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, selectedYear, selectedMonth])

  const shiftMonth = (delta: number) => {
    const total = selectedYear * 12 + (selectedMonth - 1) + delta
    setSelectedYear(Math.floor(total / 12))
    setSelectedMonth((total % 12) + 1)
  }

  const currentMonth = useMemo(getCurrentManilaMonth, [])
  const isAtCurrentMonth =
    selectedYear === currentMonth.year && selectedMonth === currentMonth.month

  // Collect user IDs we exclude from KPI reports — Admin (org owner) and
  // Supervisor (observer-tier). CoAdmin stays in: they're a working sales
  // role and any KPI assigned to them should appear in the report.
  const adminUserIds = useMemo(() => {
    const ids = new Set<number>()
    for (const m of members) {
      if (m.role === 'Admin' || m.role === 'Supervisor') ids.add(m.userId)
    }
    return ids
  }, [members])

  // Active KPIs only (disabled rows are excluded from the variance matrix).
  // The "All Assigned KPIs" card below still shows everything for management.
  const activeKpis = useMemo(() => kpis.filter((k) => !k.isDisabled), [kpis])

  // Matrix columns = active org ActivityTypes that ALSO have at least one
  // active KPI assigned to a non-admin member. Types without an active KPI
  // (and types that are no longer in the active catalog) don't appear.
  const matrixTypes = useMemo<string[]>(() => {
    const usedIds = new Set<number>()
    const usedNames = new Set<string>()
    for (const k of activeKpis) {
      if (adminUserIds.has(k.salesUserId)) continue
      if (k.activityTypeId) usedIds.add(k.activityTypeId)
      usedNames.add(k.activityType.toLowerCase())
    }
    return activeActivityTypes
      .filter((t) => usedIds.has(t.id) || usedNames.has(t.name.toLowerCase()))
      .map((t) => t.name)
  }, [activeActivityTypes, activeKpis, adminUserIds])

  const matrixTypeSet = useMemo(
    () => new Set(matrixTypes.map((t) => t.toLowerCase())),
    [matrixTypes],
  )

  const groups = useMemo<UserGroup[]>(() => {
    const map = new Map<number, UserGroup>()

    // Seed with every user that has an ACTIVE KPI assigned to one of the
    // currently-active activity types (exclude admins).
    for (const k of activeKpis) {
      if (adminUserIds.has(k.salesUserId)) continue
      if (!matrixTypeSet.has(k.activityType.toLowerCase())) continue
      if (!map.has(k.salesUserId)) {
        map.set(k.salesUserId, {
          userId: k.salesUserId,
          name: k.salesUserName ?? `User #${k.salesUserId}`,
          rowsByType: {},
        })
      }
    }
    // Fill in actuals/variance (exclude admins, only matrix types).
    for (const r of report?.rows ?? []) {
      if (adminUserIds.has(r.salesUserId)) continue
      if (!matrixTypeSet.has(r.activityType.toLowerCase())) continue
      const g = map.get(r.salesUserId) ?? {
        userId: r.salesUserId,
        name: r.salesUserName,
        rowsByType: {},
      }
      g.rowsByType[r.activityType] = r
      map.set(r.salesUserId, g)
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name))
  }, [report, activeKpis, adminUserIds, matrixTypeSet])

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true)
    try {
      await activityKpiService.assign({
        salesUserId: Number(values.salesUserId),
        activityType: values.activityType,
        targetActivityCount: Number(values.targetActivityCount),
      })
      toast.success('KPI assigned')
      setIsAssignOpen(false)
      form.reset()
      await loadAll(selectedYear, selectedMonth)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const openEdit = (kpi: ActivityKpiResponse) => {
    editForm.reset({ targetActivityCount: String(kpi.targetActivityCount) })
    setEditKpi(kpi)
  }

  const onEditSubmit = async (values: EditValues) => {
    if (!editKpi) return
    setIsUpdating(true)
    try {
      await activityKpiService.update(editKpi.id, {
        targetActivityCount: Number(values.targetActivityCount),
        isDisabled: editKpi.isDisabled,
      })
      toast.success('KPI updated')
      setEditKpi(null)
      await loadAll(selectedYear, selectedMonth)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsUpdating(false)
    }
  }

  const handleConfirmDisable = async () => {
    if (!confirmDisable) return
    try {
      await activityKpiService.disable(confirmDisable.id)
      toast.success('KPI disabled')
      await loadAll(selectedYear, selectedMonth)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setConfirmDisable(null)
    }
  }

  if (!isAdmin) return null

  return (
    <div className="space-y-6">
      <PageHeader
        title="Team KPI Variance"
        description="Org-wide KPI report. Variance = Actual − Target."
        action={
          <Button size="sm" onClick={() => setIsAssignOpen(true)} className="gap-2">
            <Plus className="h-4 w-4" /> Assign KPI
          </Button>
        }
      />

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <CardTitle className="text-base">All Sales Users with KPIs</CardTitle>
              <CardDescription>
                One row per user. Each activity type column shows Target / Actual / Variance.
                Counts cover the selected Manila calendar month.
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="icon"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="h-9 w-9"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Select
                value={String(selectedMonth)}
                onValueChange={(v) => setSelectedMonth(Number(v))}
              >
                <SelectTrigger className="h-9 w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {MONTH_LABELS.map((label, idx) => (
                    <SelectItem key={label} value={String(idx + 1)}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={String(selectedYear)}
                onValueChange={(v) => setSelectedYear(Number(v))}
              >
                <SelectTrigger className="h-9 w-[96px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 6 }).map((_, i) => {
                    const y = currentMonth.year - 4 + i
                    return (
                      <SelectItem key={y} value={String(y)}>
                        {y}
                      </SelectItem>
                    )
                  })}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="icon"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="h-9 w-9"
                disabled={isAtCurrentMonth}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              {!isAtCurrentMonth && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-9 text-xs"
                  onClick={() => {
                    setSelectedYear(currentMonth.year)
                    setSelectedMonth(currentMonth.month)
                  }}
                >
                  This month
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : groups.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No KPIs assigned in this organization yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-muted/60">
                    <th
                      rowSpan={2}
                      className="border border-border px-3 py-2 text-left align-middle font-semibold"
                    >
                      Sales User
                    </th>
                    {matrixTypes.map((t) => (
                      <th
                        key={t}
                        colSpan={3}
                        className="border border-border px-3 py-2 text-center font-semibold"
                      >
                        <span className="inline-flex items-center justify-center gap-1.5">
                          <ActivityIcon type={t} /> {t}
                        </span>
                      </th>
                    ))}
                  </tr>
                  <tr className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                    {matrixTypes.map((t) => (
                      <SubHeaderCells key={t} />
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {groups.map((g) => (
                    <tr key={g.userId} className="hover:bg-muted/30">
                      <td className="border border-border px-3 py-2 font-medium">
                        {g.name}
                      </td>
                      {matrixTypes.map((t) => (
                        <TypeCells key={t} row={g.rowsByType[t]} />
                      ))}
                    </tr>
                  ))}
                </tbody>
                {report && (
                  <tfoot>
                    <tr className="bg-muted/60 font-semibold">
                      <td className="border border-border px-3 py-2">Totals</td>
                      {matrixTypes.map((t) => {
                        const totals = (report.rows ?? [])
                          .filter(
                            (r) =>
                              r.activityType.toLowerCase() === t.toLowerCase() &&
                              !adminUserIds.has(r.salesUserId),
                          )
                          .reduce(
                            (acc, r) => {
                              acc.target += r.target
                              acc.actual += r.actual
                              acc.variance += r.variance
                              return acc
                            },
                            { target: 0, actual: 0, variance: 0 },
                          )
                        return (
                          <CellGroup key={t}>
                            <td className="border border-border px-3 py-2 text-right">
                              {totals.target}
                            </td>
                            <td className="border border-border px-3 py-2 text-right">
                              {totals.actual}
                            </td>
                            <td
                              className={
                                'border border-border px-3 py-2 text-right ' +
                                (totals.variance >= 0
                                  ? 'text-emerald-600'
                                  : 'text-rose-600')
                              }
                            >
                              {totals.variance >= 0 ? '+' : ''}
                              {totals.variance}
                            </td>
                          </CellGroup>
                        )
                      })}
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* All assigned KPIs (manage / disable) */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">All Assigned KPIs</CardTitle>
          <CardDescription>Manage KPI assignments. Disable to retire a target.</CardDescription>
        </CardHeader>
        <CardContent>
          {kpis.filter((k) => !adminUserIds.has(k.salesUserId)).length === 0 ? (
            <p className="text-sm text-muted-foreground">No KPIs assigned yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-muted/60">
                    <th className="border border-border px-3 py-2 text-left font-semibold">Sales User</th>
                    <th className="border border-border px-3 py-2 text-left font-semibold">Activity</th>
                    <th className="border border-border px-3 py-2 text-right font-semibold">Target</th>
                    <th className="border border-border px-3 py-2 text-left font-semibold">Status</th>
                    <th className="border border-border px-3 py-2 text-left font-semibold">Assigned by</th>
                    <th className="border border-border px-3 py-2 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {kpis.filter((k) => !adminUserIds.has(k.salesUserId)).map((k) => (
                    <tr key={k.id} className="hover:bg-muted/30">
                      <td className="border border-border px-3 py-2">
                        {k.salesUserName ?? `User #${k.salesUserId}`}
                      </td>
                      <td className="border border-border px-3 py-2">
                        <span className="inline-flex items-center gap-2">
                          <ActivityIcon type={k.activityType} />
                          {k.activityType}
                        </span>
                      </td>
                      <td className="border border-border px-3 py-2 text-right">
                        {k.targetActivityCount}
                      </td>
                      <td className="border border-border px-3 py-2">
                        {k.isDisabled ? (
                          <Badge variant="secondary">Disabled</Badge>
                        ) : (
                          <Badge className="bg-emerald-100 text-emerald-700 border border-emerald-200">
                            Active
                          </Badge>
                        )}
                      </td>
                      <td className="border border-border px-3 py-2 text-xs text-muted-foreground">
                        {k.assignedByUserName ?? `User #${k.assignedByUserId}`}
                      </td>
                      <td className="border border-border px-3 py-2 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => openEdit(k)}
                            aria-label="Edit KPI"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          {!k.isDisabled && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => setConfirmDisable(k)}
                              aria-label="Disable KPI"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Contact Activity Report */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contact Activity Report</CardTitle>
          <CardDescription>
            Contacts that have received activities (via their linked deals).
            {contactReport && (
              <>
                {' '}
                <span className="font-medium">{contactReport.totalContacts}</span> contacts ·{' '}
                <span className="font-medium">{contactReport.totalActivities}</span> activities.
              </>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading...</p>
          ) : !contactReport || contactReport.rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No activities linked to contacts yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="bg-muted/60">
                    <th className="border border-border px-3 py-2 text-left font-semibold">
                      Contact
                    </th>
                    <th className="border border-border px-3 py-2 text-left font-semibold">
                      Company
                    </th>
                    <th className="border border-border px-3 py-2 text-right font-semibold">
                      Deals
                    </th>
                    <th className="border border-border px-3 py-2 text-center font-semibold">
                      <span className="inline-flex items-center justify-center gap-1.5">
                        <Phone className="h-3.5 w-3.5" /> Calls
                      </span>
                    </th>
                    <th className="border border-border px-3 py-2 text-center font-semibold">
                      <span className="inline-flex items-center justify-center gap-1.5">
                        <MessageSquare className="h-3.5 w-3.5" /> Messages
                      </span>
                    </th>
                    <th className="border border-border px-3 py-2 text-center font-semibold">
                      <span className="inline-flex items-center justify-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5" /> Meetings
                      </span>
                    </th>
                    <th className="border border-border px-3 py-2 text-right font-semibold">
                      Total
                    </th>
                    <th className="border border-border px-3 py-2 text-left font-semibold">
                      Last Activity
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {contactReport.rows.map((r) => (
                    <tr key={r.personId} className="hover:bg-muted/30">
                      <td className="border border-border px-3 py-2">
                        <span className="inline-flex items-center gap-2 font-medium">
                          <UserIcon className="h-3.5 w-3.5 text-muted-foreground" />
                          {r.personName}
                        </span>
                      </td>
                      <td className="border border-border px-3 py-2">
                        {r.companyName ? (
                          <span className="inline-flex items-center gap-2">
                            <Building2 className="h-3.5 w-3.5 text-muted-foreground" />
                            {r.companyName}
                          </span>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </td>
                      <td className="border border-border px-3 py-2 text-right">
                        {r.opportunityCount}
                      </td>
                      <td className="border border-border px-3 py-2 text-center">
                        {r.callCount}
                      </td>
                      <td className="border border-border px-3 py-2 text-center">
                        {r.messageCount}
                      </td>
                      <td className="border border-border px-3 py-2 text-center">
                        {r.meetingCount}
                      </td>
                      <td className="border border-border px-3 py-2 text-right font-semibold">
                        {r.totalActivities}
                      </td>
                      <td className="border border-border px-3 py-2 text-xs text-muted-foreground">
                        {r.lastActivityAtUtc
                          ? new Date(r.lastActivityAtUtc).toLocaleString()
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmDisable !== null}
        onOpenChange={(open) => {
          if (!open) setConfirmDisable(null)
        }}
        title="Disable KPI"
        description={
          confirmDisable
            ? `Disable ${confirmDisable.activityType} KPI for ${confirmDisable.salesUserName ?? `User #${confirmDisable.salesUserId}`}?`
            : ''
        }
        confirmLabel="Disable"
        variant="destructive"
        onConfirm={handleConfirmDisable}
      />

      {/* Edit KPI dialog */}
      <Dialog
        open={editKpi !== null}
        onOpenChange={(open) => {
          if (!open) setEditKpi(null)
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit KPI Target</DialogTitle>
          </DialogHeader>
          {editKpi && (
            <div className="rounded-md bg-muted/40 px-3 py-2 text-sm">
              <div className="font-medium">
                {editKpi.salesUserName ?? `User #${editKpi.salesUserId}`}
              </div>
              <div className="text-xs text-muted-foreground inline-flex items-center gap-1.5 mt-0.5">
                <ActivityIcon type={editKpi.activityType} /> {editKpi.activityType}
              </div>
            </div>
          )}
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="targetActivityCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target count</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setEditKpi(null)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isUpdating}>
                  {isUpdating ? 'Saving...' : 'Save changes'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Assign KPI dialog */}
      <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Activity KPI</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="salesUserId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sales user</FormLabel>
                    <Select value={field.value || ''} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Pick a member" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {members.filter((m) => m.role !== 'Admin' && m.role !== 'Supervisor').map((m) => (
                          <SelectItem key={m.userId} value={String(m.userId)}>
                            {m.firstName} {m.lastName} ({m.role})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="activityType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Activity type</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select activity type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {activeActivityTypes.length === 0 ? (
                          <SelectItem value="__none__" disabled>
                            No active types — set up Activity Types first
                          </SelectItem>
                        ) : (
                          activeActivityTypes.map((t) => (
                            <SelectItem key={t.id} value={t.name}>
                              {t.name}
                              {t.category ? ` · ${t.category}` : ''}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="targetActivityCount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target count</FormLabel>
                    <FormControl>
                      <Input type="number" min={1} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsAssignOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Assigning...' : 'Assign KPI'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function SubHeaderCells() {
  return (
    <>
      <th className="border border-border px-3 py-1.5 text-right font-semibold">Target</th>
      <th className="border border-border px-3 py-1.5 text-right font-semibold">Actual</th>
      <th className="border border-border px-3 py-1.5 text-right font-semibold">Variance</th>
    </>
  )
}

function TypeCells({ row }: { row?: KpiReportRow }) {
  if (!row) {
    return (
      <>
        <td className="border border-border px-3 py-2 text-right text-muted-foreground">—</td>
        <td className="border border-border px-3 py-2 text-right text-muted-foreground">—</td>
        <td className="border border-border px-3 py-2 text-right text-muted-foreground">—</td>
      </>
    )
  }
  const positive = row.variance >= 0
  return (
    <>
      <td className="border border-border px-3 py-2 text-right">{row.target}</td>
      <td className="border border-border px-3 py-2 text-right">{row.actual}</td>
      <td
        className={
          'border border-border px-3 py-2 text-right font-semibold ' +
          (positive ? 'text-emerald-600' : 'text-rose-600')
        }
      >
        {positive ? '+' : ''}
        {row.variance}
      </td>
    </>
  )
}

function CellGroup({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
