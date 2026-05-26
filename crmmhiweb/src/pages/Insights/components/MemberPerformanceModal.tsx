import { useEffect, useMemo, useState } from 'react'
import {
  Users,
  CircleDollarSign,
  Trophy,
  TrendingDown,
  Target,
  BarChart3,
  PiggyBank,
  Layers,
  ChevronLeft,
  ArrowUpRight,
  Filter,
  CalendarDays,
  Building2,
  Sparkles,
  Flame,
  Snowflake,
  Activity,
  Phone,
  Mail,
  CalendarCheck,
  Crown,
  MapPin,
  Clock,
  Inbox,
  Loader2,
} from 'lucide-react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as RTooltip,
  CartesianGrid,
  LineChart,
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  Legend,
  FunnelChart,
  Funnel,
  LabelList,
} from 'recharts'
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { ScrollArea } from '@/components/ui/scroll-area'
import { MultiSelectFilter } from '@/components/shared/MultiSelectFilter'
import { cn } from '@/lib/utils'
import { dashboardService } from '@/services/dashboardService'
import { opportunitiesService } from '@/services/opportunitiesService'
import type {
  MemberContact,
  MemberDeal,
  MemberInsight,
  MemberPerformanceResponse,
  MemberRecentActivity,
  MonthlyRevenuePoint,
  StagePerformance,
} from '@/types/dashboard.types'
import type { OpportunityActivityResponse } from '@/types/activity.types'

// Semantic palette aligned with the existing Insights page (Tailwind tokens).
// `primary` is resolved at runtime from the active theme's --primary CSS variable,
// so the modal adapts to all themes (default/light/dark/maroon/orange/darkblue).
const PALETTE = {
  green: '#10b981', // emerald-500 — Won
  rose: '#f43f5e', // rose-500 — Lost
  amber: '#f59e0b', // amber-500 — Closed value / Warm
  orange: '#f97316', // orange-500 — secondary accent
  yellow: '#facc15', // yellow-400
  slate: '#64748b', // slate-500 — neutral
  indigo: '#6366f1', // indigo-500
  cyan: '#06b6d4', // cyan-500
  sky: '#0ea5e9', // sky-500 — Open
  violet: '#8b5cf6', // violet-500
}

function hslStringToHex(hsl: string): string {
  const parts = hsl.trim().split(/\s+/).map((p) => parseFloat(p.replace('%', '')))
  if (parts.length < 3 || parts.some(Number.isNaN)) return PALETTE.indigo
  const [h, s, l] = parts
  const sN = s / 100
  const lN = l / 100
  const k = (n: number) => (n + h / 30) % 12
  const a = sN * Math.min(lN, 1 - lN)
  const f = (n: number) => {
    const c = lN - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)))
    return Math.round(255 * c)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

function useThemePrimary(): string {
  const [hex, setHex] = useState<string>(PALETTE.indigo)
  useEffect(() => {
    if (typeof window === 'undefined') return
    const read = () => {
      const raw = getComputedStyle(document.documentElement).getPropertyValue('--primary')
      if (raw) setHex(hslStringToHex(raw))
    }
    read()
    const obs = new MutationObserver(read)
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] })
    return () => obs.disconnect()
  }, [])
  return hex
}

type MetricKey =
  | 'contacts'
  | 'deals'
  | 'pipeline'
  | 'won'
  | 'lost'
  | 'winRate'
  | 'avgDeal'
  | 'closed'

type DealStageFilter = 'all' | 'Open' | 'Won' | 'Lost'
type DateFilter = 'all' | '7d' | '30d' | '90d' | 'ytd'

type Props = {
  open: boolean
  onClose: () => void
  member: MemberInsight | null
  isTopPerformer?: boolean
}

function formatCurrency(amount: number) {
  return amount.toLocaleString('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  })
}

function formatCompact(amount: number) {
  if (Math.abs(amount) >= 1_000_000) return `₱${(amount / 1_000_000).toFixed(1)}M`
  if (Math.abs(amount) >= 1_000) return `₱${(amount / 1_000).toFixed(1)}K`
  return formatCurrency(amount)
}

function formatPercent(value: number, digits = 1) {
  return `${value.toFixed(digits)}%`
}

function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

const AXIS_TICK = { fontSize: 11, fill: 'currentColor' } as const
const AXIS_STROKE = 'hsl(var(--border))'
const GRID_STROKE = 'hsl(var(--border))'
const TOOLTIP_STYLE = {
  fontSize: 12,
  borderRadius: 8,
  border: '1px solid hsl(var(--border))',
  background: 'hsl(var(--popover))',
  color: 'hsl(var(--popover-foreground))',
} as const

function ChartGrid() {
  return <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} vertical={false} />
}
function ChartXAxis(props: React.ComponentProps<typeof XAxis>) {
  return <XAxis tick={AXIS_TICK} stroke={AXIS_STROKE} className="text-muted-foreground" {...props} />
}
function ChartYAxis(props: React.ComponentProps<typeof YAxis>) {
  return <YAxis tick={AXIS_TICK} stroke={AXIS_STROKE} className="text-muted-foreground" {...props} />
}
function ChartTooltip(props: React.ComponentProps<typeof RTooltip>) {
  return <RTooltip contentStyle={TOOLTIP_STYLE} {...props} />
}

function relativeDays(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 30) return `${days}d ago`
  if (days < 365) return `${Math.floor(days / 30)}mo ago`
  return `${Math.floor(days / 365)}y ago`
}

function dateFilterToRange(filter: DateFilter): { start?: string; end?: string } {
  if (filter === 'all') return {}
  const now = new Date()
  const end = formatDate(now)
  if (filter === '7d') return { start: formatDate(addDays(now, -7)), end }
  if (filter === '30d') return { start: formatDate(addDays(now, -30)), end }
  if (filter === '90d') return { start: formatDate(addDays(now, -90)), end }
  if (filter === 'ytd') return { start: formatDate(new Date(now.getFullYear(), 0, 1)), end }
  return {}
}

function formatDate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

function addDays(d: Date, n: number) {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}

/** Normalize a free-text activity type into Call/Message/Meeting buckets when possible. */
function activityBucket(type: string, category?: string | null): 'Call' | 'Message' | 'Meeting' | 'Other' {
  const t = (category || type || '').toLowerCase()
  if (t.includes('call') || t.includes('phone')) return 'Call'
  if (t.includes('message') || t.includes('email') || t.includes('sms') || t.includes('chat')) return 'Message'
  if (t.includes('meeting') || t.includes('visit') || t.includes('demo')) return 'Meeting'
  return 'Other'
}

export function MemberPerformanceModal({ open, onClose, member, isTopPerformer }: Props) {
  const [active, setActive] = useState<MetricKey | null>(null)
  const [dateFilter, setDateFilter] = useState<DateFilter>('all')
  const [stageFilter, setStageFilter] = useState<DealStageFilter>('all')
  const [companyFilter, setCompanyFilter] = useState<string>('all')
  const themePrimary = useThemePrimary()

  const [data, setData] = useState<MemberPerformanceResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleClose = () => {
    setActive(null)
    setDateFilter('all')
    setStageFilter('all')
    setCompanyFilter('all')
    setData(null)
    setError(null)
    onClose()
  }

  // Fetch member performance data from the backend whenever the modal opens
  // for a new member or the date filter changes. All values come from the
  // authenticated org's database — no mock or fallback data is used.
  useEffect(() => {
    if (!open || !member) return
    let cancelled = false
    const range = dateFilterToRange(dateFilter)
    setLoading(true)
    setError(null)
    dashboardService
      .getMemberPerformance(member.userId, range.start, range.end)
      .then((res) => {
        if (cancelled) return
        setData(res.data)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const msg = err instanceof Error ? err.message : 'Failed to load performance data.'
        setError(msg)
      })
      .finally(() => {
        if (cancelled) return
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [open, member, dateFilter])

  const companies = useMemo(() => {
    if (!data) return [] as string[]
    return Array.from(
      new Set(
        data.deals
          .map((d) => d.companyName)
          .filter((c): c is string => !!c && c.trim().length > 0),
      ),
    ).sort()
  }, [data])

  const filteredDeals = useMemo<MemberDeal[]>(() => {
    if (!data) return []
    return data.deals.filter((d) => {
      if (stageFilter !== 'all' && d.status !== stageFilter) return false
      if (companyFilter !== 'all' && (d.companyName ?? '') !== companyFilter) return false
      return true
    })
  }, [data, stageFilter, companyFilter])

  const filteredContacts = useMemo<MemberContact[]>(() => {
    if (!data) return []
    return data.contacts.filter((c) => {
      if (companyFilter !== 'all' && (c.companyName ?? '') !== companyFilter) return false
      return true
    })
  }, [data, companyFilter])

  if (!member) return null

  const wonDeals = data?.deals.filter((d) => d.status === 'Won') ?? []
  const lostDeals = data?.deals.filter((d) => d.status === 'Lost') ?? []
  const openDeals = data?.deals.filter((d) => d.status === 'Open') ?? []

  const closed = (data?.wonValue ?? 0) + (data?.lostValue ?? 0)
  const closedCount = wonDeals.length + lostDeals.length
  const winRate = closedCount > 0 ? (wonDeals.length / closedCount) * 100 : 0
  const avgDeal = data && data.prospectsCount > 0 ? data.pipelineValue / data.prospectsCount : 0
  const avgWonInRange =
    wonDeals.length > 0 ? wonDeals.reduce((a, b) => a + b.amount, 0) / wonDeals.length : 0

  const metrics: Array<{
    key: MetricKey
    label: string
    value: string
    sub: string
    icon: React.ReactNode
    accent: string
    accentBg: string
    important?: boolean
    tone?: 'pos' | 'neg' | 'default'
  }> = [
    {
      key: 'contacts',
      label: 'Contacts',
      value: (data?.contactsCount ?? 0).toLocaleString(),
      sub: `${data?.activeContactsCount ?? 0} active`,
      icon: <Users className="h-4 w-4" />,
      accent: themePrimary,
      accentBg: 'bg-primary/5',
    },
    {
      key: 'deals',
      label: 'Deals',
      value: (data?.prospectsCount ?? 0).toLocaleString(),
      sub: `${openDeals.length} open`,
      icon: <Layers className="h-4 w-4" />,
      accent: PALETTE.indigo,
      accentBg: 'bg-indigo-500/5',
    },
    {
      key: 'pipeline',
      label: 'Pipeline Value',
      value: formatCompact(data?.pipelineValue ?? 0),
      sub: `${data?.prospectsCount ?? 0} deals`,
      icon: <CircleDollarSign className="h-4 w-4" />,
      accent: themePrimary,
      accentBg: 'bg-primary/10',
      important: true,
    },
    {
      key: 'won',
      label: 'Won Value',
      value: formatCompact(data?.wonValue ?? 0),
      sub: `${wonDeals.length} wins`,
      icon: <Trophy className="h-4 w-4" />,
      accent: PALETTE.green,
      accentBg: 'bg-emerald-500/10',
      important: true,
      tone: 'pos',
    },
    {
      key: 'lost',
      label: 'Lost Value',
      value: formatCompact(data?.lostValue ?? 0),
      sub: `${lostDeals.length} losses`,
      icon: <TrendingDown className="h-4 w-4" />,
      accent: PALETTE.rose,
      accentBg: 'bg-rose-500/5',
      tone: 'neg',
    },
    {
      key: 'winRate',
      label: 'Win Rate',
      value: formatPercent(winRate),
      sub: `${wonDeals.length}/${closedCount} closed`,
      icon: <Target className="h-4 w-4" />,
      accent: PALETTE.orange,
      accentBg: 'bg-orange-500/5',
    },
    {
      key: 'avgDeal',
      label: 'Avg Deal Size',
      value: formatCompact(avgDeal),
      sub: 'across pipeline',
      icon: <BarChart3 className="h-4 w-4" />,
      accent: PALETTE.cyan,
      accentBg: 'bg-cyan-500/5',
    },
    {
      key: 'closed',
      label: 'Closed Value',
      value: formatCompact(closed),
      sub: 'won + lost',
      icon: <PiggyBank className="h-4 w-4" />,
      accent: PALETTE.amber,
      accentBg: 'bg-amber-500/10',
    },
  ]

  return (
    <Dialog open={open} onOpenChange={(o) => !o && handleClose()}>
      <DialogContent className="max-w-6xl w-[96vw] max-h-[92vh] p-0 overflow-hidden gap-0">
        <DialogTitle className="sr-only">
          {member.firstName} {member.lastName} — Performance
        </DialogTitle>

        {/* Themed gradient header — uses theme primary color */}
        <div className="relative bg-primary text-primary-foreground px-6 pt-6 pb-5">
          <div
            className="absolute inset-0 pointer-events-none opacity-90"
            style={{
              background: `linear-gradient(135deg, ${themePrimary} 0%, ${themePrimary} 60%, color-mix(in srgb, ${themePrimary} 65%, black) 100%)`,
            }}
          />
          <div className="relative flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <div className="relative">
                <Avatar className="h-14 w-14 ring-4 ring-primary-foreground/30 shadow-lg">
                  <AvatarFallback
                    className="bg-primary-foreground text-lg font-bold"
                    style={{ color: themePrimary }}
                  >
                    {getInitials(member.firstName, member.lastName)}
                  </AvatarFallback>
                </Avatar>
                {isTopPerformer && (
                  <div className="absolute -top-2 -right-2 bg-amber-400 rounded-full p-1 shadow-md">
                    <Crown className="h-3.5 w-3.5 text-white" />
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-bold tracking-tight">
                    {member.firstName} {member.lastName}
                  </h2>
                  {isTopPerformer && (
                    <Badge
                      className="bg-amber-400 border-0 hover:bg-amber-400 text-[10px] uppercase tracking-wider font-bold"
                      style={{ color: themePrimary }}
                    >
                      <Sparkles className="h-3 w-3 mr-1" />
                      Top Performer
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1 text-primary-foreground/85 text-sm">
                  <span className="capitalize">{member.role}</span>
                  <span className="opacity-50">·</span>
                  <span className="flex items-center gap-1">
                    <Activity className="h-3.5 w-3.5" />
                    Active
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5 text-xs bg-primary-foreground/10 backdrop-blur rounded-md px-2.5 py-1.5 border border-primary-foreground/15">
                <Filter className="h-3.5 w-3.5" />
                <span className="text-primary-foreground/80">Filters</span>
              </div>
              <Select value={dateFilter} onValueChange={(v) => setDateFilter(v as DateFilter)}>
                <SelectTrigger className="h-8 w-[130px] text-xs bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/15 [&>svg]:text-primary-foreground">
                  <CalendarDays className="h-3.5 w-3.5 mr-1.5" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All time</SelectItem>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                  <SelectItem value="ytd">Year to date</SelectItem>
                </SelectContent>
              </Select>
              <Select value={stageFilter} onValueChange={(v) => setStageFilter(v as DealStageFilter)}>
                <SelectTrigger className="h-8 w-[120px] text-xs bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/15 [&>svg]:text-primary-foreground">
                  <Layers className="h-3.5 w-3.5 mr-1.5" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All stages</SelectItem>
                  <SelectItem value="Open">Open</SelectItem>
                  <SelectItem value="Won">Won</SelectItem>
                  <SelectItem value="Lost">Lost</SelectItem>
                </SelectContent>
              </Select>
              <Select value={companyFilter} onValueChange={setCompanyFilter}>
                <SelectTrigger className="h-8 w-[150px] text-xs bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/15 [&>svg]:text-primary-foreground">
                  <Building2 className="h-3.5 w-3.5 mr-1.5" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-[260px]">
                  <SelectItem value="all">All companies</SelectItem>
                  {companies.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <ScrollArea className="max-h-[calc(92vh-128px)]">
          <div className="p-6 space-y-5 bg-muted/30">
            {loading && (
              <div className="flex items-center justify-center py-10 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                <span className="text-sm">Loading performance data…</span>
              </div>
            )}

            {error && !loading && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/5 p-4 text-sm text-rose-700 dark:text-rose-300">
                {error}
              </div>
            )}

            {!loading && !error && data && (
              <>
                {/* Active drill-down view */}
                {active && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setActive(null)}
                      className="mb-3 -ml-2 h-8 text-xs text-muted-foreground hover:text-foreground"
                    >
                      <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                      Back to overview
                    </Button>
                    <DrillPanel
                      metric={active}
                      data={data}
                      filteredDeals={filteredDeals}
                      filteredContacts={filteredContacts}
                      avgWonInRange={avgWonInRange}
                      themePrimary={themePrimary}
                    />
                  </div>
                )}

                {/* KPI grid (always visible, but compressed when drilled in) */}
                <div className={cn('transition-all duration-300', active && 'opacity-95')}>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2.5 flex items-center gap-2">
                    <Sparkles className="h-3 w-3" />
                    Performance metrics — click to drill down
                  </p>
                  <div
                    className={cn(
                      'grid gap-3',
                      active
                        ? 'grid-cols-4 lg:grid-cols-8'
                        : 'grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4',
                    )}
                  >
                    {metrics.map((m) => (
                      <MetricCard
                        key={m.key}
                        metric={m}
                        isActive={active === m.key}
                        isCompressed={!!active}
                        onClick={() => setActive(m.key)}
                      />
                    ))}
                  </div>
                </div>

                {!active && (
                  <OverviewSection
                    monthly={data.monthlyClosedRevenue}
                    stages={data.stages}
                    winRate={winRate}
                    pipelineValue={data.pipelineValue}
                    wonValue={data.wonValue}
                    themePrimary={themePrimary}
                  />
                )}
              </>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}

/* ---------- Metric Card ---------- */

function MetricCard({
  metric,
  isActive,
  isCompressed,
  onClick,
}: {
  metric: {
    key: MetricKey
    label: string
    value: string
    sub: string
    icon: React.ReactNode
    accent: string
    accentBg: string
    important?: boolean
    tone?: 'pos' | 'neg' | 'default'
  }
  isActive: boolean
  isCompressed: boolean
  onClick: () => void
}) {
  const toneText =
    metric.tone === 'pos' ? 'text-emerald-600' : metric.tone === 'neg' ? 'text-rose-600' : 'text-foreground'

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group relative text-left rounded-xl border bg-card overflow-hidden transition-all duration-200',
        'hover:-translate-y-0.5 hover:shadow-lg hover:border-primary/40',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        isActive && 'ring-2 ring-primary border-primary shadow-md',
        metric.important && !isCompressed && 'shadow-sm',
        isCompressed ? 'p-2.5' : 'p-4',
      )}
    >
      <div className={cn('absolute inset-0 pointer-events-none', metric.accentBg)} />
      {metric.important && !isCompressed && (
        <div
          className="absolute top-0 right-0 w-1 h-full"
          style={{ background: `linear-gradient(to bottom, ${metric.accent}, transparent)` }}
        />
      )}

      <div className="relative">
        <div className="flex items-center justify-between">
          <div
            className={cn(
              'flex items-center justify-center rounded-md transition-colors',
              isCompressed ? 'h-6 w-6' : 'h-7 w-7',
            )}
            style={{ background: `${metric.accent}1F`, color: metric.accent }}
          >
            {metric.icon}
          </div>
          {!isCompressed && (
            <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground transition-all group-hover:text-primary group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          )}
        </div>
        <p
          className={cn(
            'mt-2 uppercase tracking-wider font-semibold text-muted-foreground',
            isCompressed ? 'text-[10px]' : 'text-[11px]',
          )}
        >
          {metric.label}
        </p>
        <p
          className={cn(
            'font-bold tabular-nums tracking-tight',
            isCompressed ? 'text-base mt-0.5' : 'text-2xl mt-1',
            toneText,
          )}
        >
          {metric.value}
        </p>
        {!isCompressed && (
          <p className="text-[11px] text-muted-foreground mt-1 truncate">{metric.sub}</p>
        )}
      </div>
    </button>
  )
}

/* ---------- Overview (when nothing is drilled into) ---------- */

function OverviewSection({
  monthly,
  stages,
  winRate,
  pipelineValue,
  wonValue,
  themePrimary,
}: {
  monthly: MonthlyRevenuePoint[]
  stages: StagePerformance[]
  winRate: number
  pipelineValue: number
  wonValue: number
  themePrimary: string
}) {
  const lastStage = stages.length > 0 ? stages[stages.length - 1] : null
  const firstStage = stages.length > 0 ? stages[0] : null
  const stagePct =
    firstStage && lastStage && firstStage.count > 0
      ? (lastStage.count / firstStage.count) * 100
      : 0

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <div className="md:col-span-2 rounded-xl border bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold text-foreground">Closed Revenue Trend</h3>
            <p className="text-xs text-muted-foreground">Won deal value over the last 12 months</p>
          </div>
          <Badge variant="outline" className="text-[10px]">12 mo</Badge>
        </div>
        <div className="h-[200px]">
          {monthly.every((m) => m.value === 0) ? (
            <EmptyChart label="No won deals in the last 12 months" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="overviewArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={themePrimary} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={themePrimary} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <ChartGrid />
                <ChartXAxis dataKey="period" />
                <ChartYAxis tickFormatter={(v: number) => formatCompact(v)} />
                <ChartTooltip formatter={(v) => formatCurrency(Number(v))} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke={themePrimary}
                  strokeWidth={2.5}
                  fill="url(#overviewArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-xl border bg-card p-5 shadow-sm">
        <h3 className="text-sm font-semibold text-foreground mb-1">Quick Pulse</h3>
        <p className="text-xs text-muted-foreground mb-4">At-a-glance health</p>
        <div className="space-y-3">
          <PulseRow
            label="Win rate"
            value={formatPercent(winRate)}
            pct={winRate}
            color={PALETTE.green}
          />
          <PulseRow
            label="Pipeline coverage"
            value={
              wonValue > 0
                ? `${(pipelineValue / wonValue).toFixed(1)}x`
                : pipelineValue > 0
                  ? '∞'
                  : '—'
            }
            pct={wonValue > 0 ? Math.min(100, (pipelineValue / wonValue) * 20) : 0}
            color={themePrimary}
          />
          <PulseRow
            label="Stage progression"
            value={lastStage ? `${lastStage.count} ${lastStage.name.toLowerCase()}` : '—'}
            pct={stagePct}
            color={PALETTE.amber}
          />
        </div>
        <div className="mt-4 pt-3 border-t text-[11px] text-muted-foreground">
          Click any metric above for in-depth analysis with charts, lists, and trends.
        </div>
      </div>
    </div>
  )
}

function PulseRow({ label, value, pct, color }: { label: string; value: string; pct: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-muted-foreground font-medium">{label}</span>
        <span className="font-semibold tabular-nums text-foreground">{value}</span>
      </div>
      <div className="h-1.5 rounded-full bg-muted overflow-hidden">
        <div
          className="h-full rounded-full transition-[width] duration-500"
          style={{ width: `${Math.min(100, pct)}%`, background: color }}
        />
      </div>
    </div>
  )
}

function EmptyChart({ label }: { label: string }) {
  return (
    <div className="h-full flex items-center justify-center text-xs text-muted-foreground">
      {label}
    </div>
  )
}

/* ---------- Drill-down router ---------- */

function DrillPanel({
  metric,
  data,
  filteredDeals,
  filteredContacts,
  avgWonInRange,
  themePrimary,
}: {
  metric: MetricKey
  data: MemberPerformanceResponse
  filteredDeals: MemberDeal[]
  filteredContacts: MemberContact[]
  avgWonInRange: number
  themePrimary: string
}) {
  switch (metric) {
    case 'contacts':
      return (
        <ContactsDrill
          contacts={filteredContacts}
          recentActivities={data.recentActivities}
          themePrimary={themePrimary}
        />
      )
    case 'deals':
      return <DealsDrill deals={filteredDeals} />
    case 'pipeline':
      return <PipelineDrill stages={data.stages} themePrimary={themePrimary} />
    case 'won':
      return (
        <WonDrill
          deals={filteredDeals.filter((d) => d.status === 'Won')}
          avgWon={avgWonInRange}
          themePrimary={themePrimary}
        />
      )
    case 'lost':
      return (
        <LostDrill
          deals={filteredDeals.filter((d) => d.status === 'Lost')}
          reasons={data.lossReasons}
          themePrimary={themePrimary}
        />
      )
    case 'winRate':
      return (
        <WinRateDrill
          deals={filteredDeals}
          totalProspects={data.prospectsCount}
          themePrimary={themePrimary}
        />
      )
    case 'avgDeal':
      return <AvgDealDrill deals={filteredDeals} themePrimary={themePrimary} />
    case 'closed':
      return (
        <ClosedValueDrill
          monthly={data.monthlyClosedRevenue}
          wonValue={data.wonValue}
          lostValue={data.lostValue}
          themePrimary={themePrimary}
        />
      )
  }
}

/* ---------- Contacts drill ---------- */

function ContactsDrill({
  contacts,
  recentActivities,
  themePrimary,
}: {
  contacts: MemberContact[]
  recentActivities: MemberRecentActivity[]
  themePrimary: string
}) {
  const [tab, setTab] = useState<'all' | 'active' | 'inactive' | 'recent'>('all')
  const filtered = useMemo(() => {
    if (tab === 'active') return contacts.filter((c) => c.isActive)
    if (tab === 'inactive') return contacts.filter((c) => !c.isActive)
    if (tab === 'recent') {
      return [...contacts]
        .sort((a, b) => new Date(b.lastContactedAtUtc).getTime() - new Date(a.lastContactedAtUtc).getTime())
        .slice(0, 15)
    }
    return contacts
  }, [contacts, tab])

  // Bucket recent activities by date + type for the stacked bar chart.
  const activityChartData = useMemo(() => {
    const buckets: Record<
      string,
      { period: string; ts: number; calls: number; messages: number; meetings: number; other: number }
    > = {}
    recentActivities.forEach((a) => {
      const d = new Date(a.timestamp)
      const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      const ts = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
      if (!buckets[key])
        buckets[key] = { period: key, ts, calls: 0, messages: 0, meetings: 0, other: 0 }
      const bucket = activityBucket(a.type, a.activityTypeCategory)
      if (bucket === 'Call') buckets[key].calls += 1
      else if (bucket === 'Message') buckets[key].messages += 1
      else if (bucket === 'Meeting') buckets[key].meetings += 1
      else buckets[key].other += 1
    })
    return Object.values(buckets).sort((a, b) => a.ts - b.ts)
  }, [recentActivities])

  return (
    <DrillCard
      title="Contacts"
      subtitle={`${contacts.length} contact${contacts.length === 1 ? '' : 's'} in scope`}
      accent={themePrimary}
    >
      <div className="grid gap-4 md:grid-cols-5">
        <div className="md:col-span-3 rounded-lg border bg-card">
          <div className="px-4 py-3 border-b flex items-center gap-2 flex-wrap">
            {(['all', 'active', 'inactive', 'recent'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  'text-xs px-3 py-1.5 rounded-full font-medium transition-colors capitalize',
                  tab === t
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-muted text-muted-foreground hover:bg-muted/70',
                )}
              >
                {t === 'recent' ? 'Recently contacted' : t}
              </button>
            ))}
          </div>
          <div className="max-h-[360px] overflow-y-auto divide-y">
            {filtered.length === 0 && (
              <p className="text-sm text-muted-foreground p-4">No contacts in this view.</p>
            )}
            {filtered.map((c) => {
              const name = `${c.firstName} ${c.lastName}`.trim() || '—'
              return (
                <div
                  key={c.id}
                  className="px-4 py-3 flex items-center gap-3 hover:bg-accent/40 transition-colors"
                >
                  <Avatar className="h-9 w-9 flex-shrink-0">
                    <AvatarFallback className="text-[11px] bg-primary/10 text-primary font-semibold">
                      {`${c.firstName?.[0] ?? ''}${c.lastName?.[0] ?? ''}`.toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-foreground truncate">{name}</p>
                      <Badge
                        variant="outline"
                        className={cn(
                          'text-[10px] capitalize px-1.5 py-0',
                          c.isActive
                            ? 'border-emerald-500 text-emerald-600'
                            : 'border-border text-muted-foreground',
                        )}
                      >
                        {c.isActive ? 'active' : 'inactive'}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate">
                      {c.companyName ?? '—'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-foreground tabular-nums">
                      {c.interactions} touches
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {relativeDays(c.lastContactedAtUtc)}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="md:col-span-2 space-y-3">
          <div className="rounded-lg border bg-card p-4">
            <h4 className="text-sm font-semibold text-foreground mb-3">Interaction Mix</h4>
            <div className="h-[160px]">
              {activityChartData.length === 0 ? (
                <EmptyChart label="No activity recorded yet" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activityChartData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                    <ChartGrid />
                    <ChartXAxis dataKey="period" />
                    <ChartYAxis allowDecimals={false} />
                    <ChartTooltip />
                    <Legend wrapperStyle={{ fontSize: 10 }} />
                    <Bar dataKey="calls" stackId="a" fill={themePrimary} radius={[0, 0, 0, 0]} />
                    <Bar dataKey="messages" stackId="a" fill={PALETTE.amber} radius={[0, 0, 0, 0]} />
                    <Bar dataKey="meetings" stackId="a" fill={PALETTE.green} radius={[0, 0, 0, 0]} />
                    <Bar dataKey="other" stackId="a" fill={PALETTE.slate} radius={[2, 2, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <h4 className="text-sm font-semibold text-foreground mb-2">Recent Timeline</h4>
            <div className="space-y-2 max-h-[160px] overflow-y-auto">
              {recentActivities.length === 0 && (
                <p className="text-xs text-muted-foreground">No activities yet.</p>
              )}
              {recentActivities.slice(0, 6).map((a) => {
                const bucket = activityBucket(a.type, a.activityTypeCategory)
                const Icon =
                  bucket === 'Call'
                    ? Phone
                    : bucket === 'Message'
                      ? Mail
                      : bucket === 'Meeting'
                        ? CalendarCheck
                        : Activity
                const label = a.activityTypeName || a.type || bucket
                return (
                  <div key={a.id} className="flex items-start gap-2 text-xs">
                    <div className="h-6 w-6 rounded-full bg-primary/10 text-primary flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon className="h-3 w-3" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-foreground">
                        {label}
                        {a.personName && (
                          <>
                            {' '}
                            · <span className="text-muted-foreground font-normal">{a.personName}</span>
                          </>
                        )}
                      </p>
                      {a.subject && (
                        <p className="text-muted-foreground truncate">{a.subject}</p>
                      )}
                      <p className="text-[10px] text-muted-foreground/80">
                        {relativeDays(a.timestamp)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
    </DrillCard>
  )
}

/* ---------- Deals drill ---------- */

function DealsDrill({ deals }: { deals: MemberDeal[] }) {
  // Three independent multi-select filter axes — all checkbox-based.
  // Empty array = no constraint on that axis.
  const [statusFilter, setStatusFilter] = useState<string[]>([])
  const [stageFilter, setStageFilter] = useState<string[]>([])
  const [ratingFilter, setRatingFilter] = useState<string[]>([])

  // Status options pulled from the live data (so we don't show "Won" pills
  // when the rep has no Won deals). Falls back to the canonical trio when
  // empty so the dropdown still has something to click.
  const statusOptions = useMemo(() => {
    const seen = new Set<string>()
    deals.forEach((d) => seen.add(d.status))
    const fromData = Array.from(seen).filter(Boolean)
    const base = fromData.length > 0 ? fromData : ['Open', 'Won', 'Lost']
    return base.map((s) => ({ value: s, label: s }))
  }, [deals])

  const stageOptions = useMemo(() => {
    const seen = new Set<string>()
    deals.forEach((d) => {
      if (d.stageName) seen.add(d.stageName)
    })
    return Array.from(seen).sort().map((s) => ({ value: s, label: s }))
  }, [deals])

  const ratingOptions = useMemo(() => {
    const seen = new Set<string>()
    deals.forEach((d) => {
      if (d.rating) seen.add(d.rating)
    })
    const fromData = Array.from(seen)
    const base = fromData.length > 0 ? fromData : ['Hot', 'Warm', 'Cold']
    return base.map((r) => ({ value: r, label: r }))
  }, [deals])

  const filtered = useMemo(() => {
    return deals.filter((d) => {
      if (statusFilter.length > 0 && !statusFilter.includes(d.status)) return false
      if (stageFilter.length > 0 && (!d.stageName || !stageFilter.includes(d.stageName))) return false
      if (ratingFilter.length > 0 && !ratingFilter.includes(d.rating)) return false
      return true
    })
  }, [deals, statusFilter, stageFilter, ratingFilter])

  const hasActiveFilter =
    statusFilter.length > 0 || stageFilter.length > 0 || ratingFilter.length > 0

  const visible = filtered.slice(0, 25)
  const [selectedId, setSelectedId] = useState<string | null>(visible[0]?.id ?? null)
  const [activities, setActivities] = useState<OpportunityActivityResponse[]>([])
  const [activitiesLoading, setActivitiesLoading] = useState(false)

  useEffect(() => {
    if (visible.length === 0) {
      setSelectedId(null)
      return
    }
    if (!selectedId || !visible.some((d) => d.id === selectedId)) {
      setSelectedId(visible[0].id)
    }
  }, [visible, selectedId])

  // Fetch real activity feed for the selected deal from the backend.
  useEffect(() => {
    if (!selectedId) {
      setActivities([])
      return
    }
    let cancelled = false
    setActivitiesLoading(true)
    opportunitiesService
      .getActivities(selectedId)
      .then((res) => {
        if (cancelled) return
        const items = [...res.data.items].sort(
          (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
        )
        setActivities(items)
      })
      .catch(() => {
        if (cancelled) return
        setActivities([])
      })
      .finally(() => {
        if (cancelled) return
        setActivitiesLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [selectedId])

  const selected = visible.find((d) => d.id === selectedId) ?? null

  return (
    <DrillCard
      title="Deals"
      subtitle={`${deals.length} deal${deals.length === 1 ? '' : 's'} handled · click a row to view its activity`}
      accent={PALETTE.indigo}
    >
      <div className="grid gap-4 lg:grid-cols-5">
        <div className="lg:col-span-3 rounded-lg border bg-card flex flex-col min-h-0">
          <div className="px-4 py-3 border-b flex items-center gap-2 flex-wrap">
            <span className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold mr-1">
              Filters
            </span>
            <MultiSelectFilter
              label="Status"
              options={statusOptions}
              selected={statusFilter}
              onChange={setStatusFilter}
              triggerClassName="h-8 text-xs min-w-[120px]"
            />
            <MultiSelectFilter
              label="Stage"
              options={stageOptions}
              selected={stageFilter}
              onChange={setStageFilter}
              triggerClassName="h-8 text-xs min-w-[140px]"
            />
            <MultiSelectFilter
              label="Rating"
              options={ratingOptions}
              selected={ratingFilter}
              onChange={setRatingFilter}
              triggerClassName="h-8 text-xs min-w-[120px]"
            />
            <span className="ml-auto text-[11px] text-muted-foreground tabular-nums">
              {filtered.length} of {deals.length}
            </span>
            {hasActiveFilter && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs text-muted-foreground"
                onClick={() => {
                  setStatusFilter([])
                  setStageFilter([])
                  setRatingFilter([])
                }}
              >
                Clear
              </Button>
            )}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-[11px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="text-left px-4 py-2 font-semibold">Deal</th>
                  <th className="text-left px-4 py-2 font-semibold">Stage</th>
                  <th className="text-left px-4 py-2 font-semibold">Rating</th>
                  <th className="text-right px-4 py-2 font-semibold">Value</th>
                  <th className="text-right px-4 py-2 font-semibold">Last activity</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={5} className="text-center py-6 text-muted-foreground text-xs">
                      No deals match the selected filters.
                    </td>
                  </tr>
                )}
                {visible.map((d) => {
                  const isSelected = d.id === selectedId
                  const lastActivity = d.lastActivityAtUtc ?? d.updatedAtUtc
                  return (
                    <tr
                      key={d.id}
                      onClick={() => setSelectedId(d.id)}
                      className={cn(
                        'cursor-pointer transition-colors',
                        isSelected ? 'bg-primary/10 hover:bg-primary/15' : 'hover:bg-accent/40',
                      )}
                    >
                      <td className="px-4 py-2.5 relative">
                        {isSelected && (
                          <span className="absolute left-0 top-0 bottom-0 w-0.5 bg-primary" />
                        )}
                        <p
                          className={cn(
                            'font-medium truncate max-w-[260px]',
                            isSelected ? 'text-primary' : 'text-foreground',
                          )}
                        >
                          {d.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">
                          {d.companyName ?? d.personName ?? '—'}
                        </p>
                      </td>
                      <td className="px-4 py-2.5">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                          {d.stageName ?? '—'}
                        </span>
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={cn(
                            'text-[11px] inline-flex items-center gap-1 px-2 py-0.5 rounded-full',
                            d.rating === 'Hot'
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                              : d.rating === 'Warm'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-300'
                                : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300',
                          )}
                        >
                          {d.rating === 'Hot' ? (
                            <Flame className="h-3 w-3" />
                          ) : d.rating === 'Cold' ? (
                            <Snowflake className="h-3 w-3" />
                          ) : null}
                          {d.rating}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-foreground">
                        {formatCompact(d.amount)}
                      </td>
                      <td className="px-4 py-2.5 text-right text-xs text-muted-foreground">
                        {d.lastActivityAtUtc ? relativeDays(lastActivity) : '—'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-2">
          <DealActivityPanel
            deal={selected}
            activities={activities}
            loading={activitiesLoading}
          />
        </div>
      </div>
    </DrillCard>
  )
}

function DealActivityPanel({
  deal,
  activities,
  loading,
}: {
  deal: MemberDeal | null
  activities: OpportunityActivityResponse[]
  loading: boolean
}) {
  if (!deal) {
    return (
      <div className="rounded-lg border bg-card p-6 text-center h-full flex flex-col items-center justify-center gap-2 min-h-[280px]">
        <Inbox className="h-8 w-8 text-muted-foreground/60" />
        <p className="text-sm font-medium text-foreground">No deal selected</p>
        <p className="text-xs text-muted-foreground">
          Pick a deal from the list to view its activity feed.
        </p>
      </div>
    )
  }

  const counts = {
    Call: activities.filter((a) => activityBucket(a.type, a.activityTypeCategory) === 'Call').length,
    Message: activities.filter((a) => activityBucket(a.type, a.activityTypeCategory) === 'Message')
      .length,
    Meeting: activities.filter((a) => activityBucket(a.type, a.activityTypeCategory) === 'Meeting')
      .length,
  }
  const lastDate = activities[0]?.timestamp

  return (
    <div className="rounded-lg border bg-card flex flex-col h-full">
      <div className="px-4 py-3 border-b">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              Activity feed
            </p>
            <p className="text-sm font-semibold text-foreground truncate" title={deal.name}>
              {deal.name}
            </p>
            <p className="text-[11px] text-muted-foreground truncate">
              {deal.companyName ?? deal.personName ?? '—'}
            </p>
          </div>
          <Badge
            variant="outline"
            className={cn(
              'text-[10px] flex-shrink-0',
              deal.status === 'Won'
                ? 'border-emerald-500 text-emerald-600'
                : deal.status === 'Lost'
                  ? 'border-rose-500 text-rose-600'
                  : 'border-primary text-primary',
            )}
          >
            {deal.status}
          </Badge>
        </div>
        <div className="grid grid-cols-3 gap-1.5 mt-3">
          <ActivityCount icon={<Phone className="h-3 w-3" />} label="Calls" count={counts.Call} />
          <ActivityCount icon={<Mail className="h-3 w-3" />} label="Messages" count={counts.Message} />
          <ActivityCount
            icon={<CalendarCheck className="h-3 w-3" />}
            label="Meetings"
            count={counts.Meeting}
          />
        </div>
        {lastDate && (
          <p className="text-[10px] text-muted-foreground mt-2 flex items-center gap-1">
            <Clock className="h-3 w-3" />
            Last activity {relativeDays(lastDate)}
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto max-h-[440px]">
        {loading && (
          <div className="flex items-center justify-center py-6 text-xs text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            Loading activity…
          </div>
        )}
        {!loading && activities.length === 0 && (
          <p className="p-4 text-xs text-muted-foreground text-center">
            No activity recorded for this deal.
          </p>
        )}
        {!loading && activities.length > 0 && (
          <ol className="relative">
            {activities.map((a, idx) => {
              const bucket = activityBucket(a.type, a.activityTypeCategory)
              const Icon =
                bucket === 'Call'
                  ? Phone
                  : bucket === 'Message'
                    ? Mail
                    : bucket === 'Meeting'
                      ? CalendarCheck
                      : Activity
              const accent =
                bucket === 'Call'
                  ? PALETTE.indigo
                  : bucket === 'Message'
                    ? PALETTE.amber
                    : bucket === 'Meeting'
                      ? PALETTE.green
                      : PALETTE.slate
              const isLast = idx === activities.length - 1
              const subject = a.subject?.trim() || a.activityTypeName || a.type
              return (
                <li key={a.id} className="relative px-4 py-3">
                  {!isLast && (
                    <span
                      className="absolute left-[1.625rem] top-9 bottom-0 w-px bg-border"
                      aria-hidden
                    />
                  )}
                  <div className="flex items-start gap-3">
                    <div
                      className="h-6 w-6 rounded-full flex items-center justify-center flex-shrink-0 ring-4 ring-card"
                      style={{ background: `${accent}1F`, color: accent }}
                    >
                      <Icon className="h-3 w-3" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-foreground truncate">{subject}</p>
                        <span className="text-[9px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded flex-shrink-0 bg-muted text-muted-foreground">
                          {a.activityTypeName || a.type}
                        </span>
                      </div>
                      {deal.personName && (
                        <p className="text-[11px] text-muted-foreground truncate">
                          with {deal.personName}
                        </p>
                      )}
                      <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-1 flex-wrap">
                        <span className="flex items-center gap-1">
                          <Clock className="h-2.5 w-2.5" />
                          {relativeDays(a.timestamp)}
                        </span>
                        {a.location && (
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="h-2.5 w-2.5 flex-shrink-0" />
                            <span className="truncate">{a.location}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </div>
  )
}

function ActivityCount({
  icon,
  label,
  count,
}: {
  icon: React.ReactNode
  label: string
  count: number
}) {
  return (
    <div className="rounded-md border bg-muted/30 px-2 py-1.5">
      <div className="flex items-center gap-1 text-muted-foreground">
        {icon}
        <span className="text-[9px] uppercase tracking-wider font-semibold">{label}</span>
      </div>
      <p className="text-sm font-bold tabular-nums text-foreground mt-0.5">{count}</p>
    </div>
  )
}

/* ---------- Pipeline drill ---------- */

function PipelineDrill({
  stages,
  themePrimary,
}: {
  stages: StagePerformance[]
  themePrimary: string
}) {
  const stageColors = [themePrimary, PALETTE.cyan, PALETTE.amber, PALETTE.orange, PALETTE.green]
  const funnelData = stages.map((s, i) => ({
    name: s.name,
    value: s.count,
    fill: stageColors[i % stageColors.length] ?? PALETTE.slate,
  }))

  if (stages.length === 0) {
    return (
      <DrillCard title="Pipeline Funnel" subtitle="Stage-by-stage progression" accent={themePrimary}>
        <div className="rounded-lg border bg-card p-8 text-center text-sm text-muted-foreground">
          No sales stages have been configured or this rep has no deals yet.
        </div>
      </DrillCard>
    )
  }

  return (
    <DrillCard
      title="Pipeline Funnel"
      subtitle="Stage-by-stage progression and conversion"
      accent={themePrimary}
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <h4 className="text-sm font-semibold text-foreground mb-3">Funnel</h4>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <FunnelChart>
                <ChartTooltip />
                <Funnel dataKey="value" data={funnelData} isAnimationActive>
                  <LabelList
                    position="right"
                    fill="hsl(var(--foreground))"
                    stroke="none"
                    dataKey="name"
                    style={{ fontSize: 12, fontWeight: 600 }}
                  />
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-lg border bg-card p-4">
          <h4 className="text-sm font-semibold text-foreground mb-3">Value by Stage</h4>
          <div className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stages} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={GRID_STROKE} horizontal={false} />
                <ChartXAxis type="number" tickFormatter={(v: number) => formatCompact(v)} />
                <ChartYAxis type="category" dataKey="name" width={90} />
                <ChartTooltip formatter={(v) => formatCurrency(Number(v))} />
                <Bar dataKey="value" fill={themePrimary} radius={[0, 4, 4, 0]}>
                  {stages.map((_, i) => (
                    <Cell key={i} fill={stageColors[i % stageColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <h4 className="text-sm font-semibold text-foreground mb-3">Conversion Rates</h4>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {stages.map((s, i) => (
            <div key={s.name} className="text-center rounded-lg border p-3 bg-muted/30">
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
                {s.name}
              </p>
              <p className="text-xl font-bold tabular-nums text-foreground mt-1">{s.count}</p>
              <p className="text-[11px] text-muted-foreground mt-0.5">{formatCompact(s.value)}</p>
              {i > 0 && (
                <p
                  className={cn(
                    'text-[10px] font-semibold mt-1.5',
                    s.conversion >= 60
                      ? 'text-emerald-600'
                      : s.conversion >= 40
                        ? 'text-amber-600'
                        : 'text-rose-600',
                  )}
                >
                  {s.conversion}% from prev
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </DrillCard>
  )
}

/* ---------- Won drill ---------- */

function WonDrill({
  deals,
  avgWon,
  themePrimary,
}: {
  deals: MemberDeal[]
  avgWon: number
  themePrimary: string
}) {
  const withCycle = deals.filter((d) => d.cycleDays != null) as Array<
    MemberDeal & { cycleDays: number }
  >
  const sortedByCycle = [...withCycle].sort((a, b) => a.cycleDays - b.cycleDays)
  const avgCycle = withCycle.length
    ? Math.round(withCycle.reduce((a, b) => a + b.cycleDays, 0) / withCycle.length)
    : 0
  const fastest = sortedByCycle[0]
  const totalWon = deals.reduce((a, b) => a + b.amount, 0)
  const largest = deals.length ? Math.max(...deals.map((d) => d.amount)) : 0

  return (
    <DrillCard
      title="Won Deals"
      subtitle={`${deals.length} closed-won · ${formatCompact(totalWon)}`}
      accent={PALETTE.green}
    >
      <div className="grid gap-3 md:grid-cols-4">
        <StatTile
          label="Avg deal size"
          value={formatCompact(avgWon)}
          accent={PALETTE.green}
          icon={<Trophy className="h-4 w-4" />}
        />
        <StatTile
          label="Avg sales cycle"
          value={avgCycle > 0 ? `${avgCycle}d` : '—'}
          accent={themePrimary}
          icon={<CalendarDays className="h-4 w-4" />}
        />
        <StatTile
          label="Fastest close"
          value={fastest ? `${fastest.cycleDays}d` : '—'}
          accent={PALETTE.amber}
          icon={<Sparkles className="h-4 w-4" />}
          sub={fastest?.name}
        />
        <StatTile
          label="Largest win"
          value={formatCompact(largest)}
          accent={PALETTE.yellow}
          icon={<Crown className="h-4 w-4" />}
        />
      </div>

      <div className="rounded-lg border bg-card">
        <div className="px-4 py-3 border-b">
          <h4 className="text-sm font-semibold text-foreground">Closed-Won Detail</h4>
          <p className="text-[11px] text-muted-foreground">Sorted by close date</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-[11px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="text-left px-4 py-2 font-semibold">Deal</th>
                <th className="text-right px-4 py-2 font-semibold">Closed</th>
                <th className="text-right px-4 py-2 font-semibold">Cycle</th>
                <th className="text-right px-4 py-2 font-semibold">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {[...deals]
                .sort(
                  (a, b) =>
                    new Date(b.closedAtUtc ?? 0).getTime() - new Date(a.closedAtUtc ?? 0).getTime(),
                )
                .slice(0, 20)
                .map((d) => (
                  <tr key={d.id} className="hover:bg-emerald-500/5 transition-colors">
                    <td className="px-4 py-2.5">
                      <p className="font-medium text-foreground truncate max-w-[280px]">{d.name}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {d.companyName ?? d.personName ?? '—'}
                      </p>
                    </td>
                    <td className="px-4 py-2.5 text-right text-xs text-muted-foreground">
                      {d.closedAtUtc ? relativeDays(d.closedAtUtc) : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums text-xs text-muted-foreground">
                      {d.cycleDays != null ? `${d.cycleDays}d` : '—'}
                    </td>
                    <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-emerald-600">
                      {formatCompact(d.amount)}
                    </td>
                  </tr>
                ))}
              {deals.length === 0 && (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-muted-foreground text-xs">
                    No closed-won deals in this view.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DrillCard>
  )
}

/* ---------- Lost drill ---------- */

function LostDrill({
  deals,
  reasons,
  themePrimary,
}: {
  deals: MemberDeal[]
  reasons: Array<{ reason: string; count: number; value: number }>
  themePrimary: string
}) {
  const colors = [PALETTE.rose, PALETTE.amber, PALETTE.yellow, PALETTE.slate, themePrimary, PALETTE.cyan]
  const totalLost = deals.reduce((a, b) => a + b.amount, 0)
  return (
    <DrillCard
      title="Lost Deals"
      subtitle={`${deals.length} closed-lost · ${formatCompact(totalLost)}`}
      accent={PALETTE.rose}
    >
      <div className="grid gap-4 md:grid-cols-5">
        <div className="md:col-span-2 rounded-lg border bg-card p-4">
          <h4 className="text-sm font-semibold text-foreground mb-3">Loss Reasons</h4>
          <div className="h-[260px]">
            {reasons.length === 0 ? (
              <EmptyChart label="No loss reasons recorded" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={reasons}
                    dataKey="count"
                    nameKey="reason"
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={90}
                    paddingAngle={2}
                  >
                    {reasons.map((_, i) => (
                      <Cell key={i} fill={colors[i % colors.length]} />
                    ))}
                  </Pie>
                  <ChartTooltip />
                  <Legend wrapperStyle={{ fontSize: 10 }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="md:col-span-3 rounded-lg border bg-card p-4">
          <h4 className="text-sm font-semibold text-foreground mb-3">Reason Breakdown</h4>
          {reasons.length === 0 && (
            <p className="text-xs text-muted-foreground">No loss reasons recorded.</p>
          )}
          <div className="space-y-2.5">
            {reasons.map((r, i) => (
              <div key={r.reason}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: colors[i % colors.length] }}
                    />
                    <span className="font-medium text-foreground">{r.reason}</span>
                  </div>
                  <span className="text-muted-foreground">
                    <span className="font-semibold text-foreground">{r.count}</span> ·{' '}
                    {formatCompact(r.value)}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(r.count / Math.max(...reasons.map((x) => x.count), 1)) * 100}%`,
                      background: colors[i % colors.length],
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-lg border bg-card">
        <div className="px-4 py-3 border-b">
          <h4 className="text-sm font-semibold text-foreground">Closed-Lost Detail</h4>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-[11px] uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="text-left px-4 py-2 font-semibold">Deal</th>
                <th className="text-left px-4 py-2 font-semibold">Reason</th>
                <th className="text-right px-4 py-2 font-semibold">Value</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {deals.length === 0 && (
                <tr>
                  <td colSpan={3} className="text-center py-6 text-muted-foreground text-xs">
                    No closed-lost deals in this view.
                  </td>
                </tr>
              )}
              {deals.slice(0, 15).map((d) => (
                <tr key={d.id} className="hover:bg-rose-500/5 transition-colors">
                  <td className="px-4 py-2.5">
                    <p className="font-medium text-foreground truncate max-w-[280px]">{d.name}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {d.companyName ?? d.personName ?? '—'}
                    </p>
                  </td>
                  <td className="px-4 py-2.5 text-xs text-muted-foreground">
                    {d.closeReason ?? '—'}
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums font-semibold text-rose-600">
                    {formatCompact(d.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </DrillCard>
  )
}

/* ---------- Win Rate drill ---------- */

function WinRateDrill({
  deals,
  totalProspects,
  themePrimary,
}: {
  deals: MemberDeal[]
  totalProspects: number
  themePrimary: string
}) {
  const won = deals.filter((d) => d.status === 'Won').length
  const lost = deals.filter((d) => d.status === 'Lost').length
  const total = won + lost
  const rate = total ? (won / total) * 100 : 0

  // Bucket closed deals by month using closedAtUtc — gives a real win-rate trend.
  const monthKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`

  const monthBuckets = new Map<
    string,
    { period: string; year: number; month: number; won: number; lost: number }
  >()

  const now = new Date()
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = monthKey(d)
    monthBuckets.set(key, {
      period: d.toLocaleString('en-US', { month: 'short' }),
      year: d.getFullYear(),
      month: d.getMonth(),
      won: 0,
      lost: 0,
    })
  }

  deals.forEach((deal) => {
    if (!deal.closedAtUtc) return
    const closedDate = new Date(deal.closedAtUtc)
    const key = monthKey(closedDate)
    const bucket = monthBuckets.get(key)
    if (!bucket) return
    if (deal.status === 'Won') bucket.won += 1
    else if (deal.status === 'Lost') bucket.lost += 1
  })

  const trend = Array.from(monthBuckets.values()).map((b) => ({
    period: b.period,
    won: b.won,
    lost: b.lost,
    rate: b.won + b.lost > 0 ? Math.round((b.won / (b.won + b.lost)) * 100) : 0,
  }))

  const ratesWithData = trend.filter((t) => t.won + t.lost > 0).map((t) => t.rate)
  const quarterAvg =
    trend.slice(-3).reduce((a, b) => a + (b.won + b.lost > 0 ? b.rate : 0), 0) /
    Math.max(1, trend.slice(-3).filter((t) => t.won + t.lost > 0).length)

  return (
    <DrillCard
      title="Win Rate"
      subtitle="Calculation breakdown and historical trend"
      accent={PALETTE.orange}
    >
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-lg border bg-card p-4">
          <h4 className="text-sm font-semibold text-foreground mb-2">Calculation</h4>
          <p className="text-xs text-muted-foreground mb-4">
            Won deals divided by total closed deals
          </p>
          <div className="flex items-center justify-center my-4">
            <div className="relative h-32 w-32">
              <svg viewBox="0 0 100 100" className="-rotate-90">
                <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke={PALETTE.green}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${(rate / 100) * 263.9} 263.9`}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-2xl font-bold tabular-nums text-foreground">
                  {rate.toFixed(0)}%
                </span>
                <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  win rate
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-center text-xs">
            <div className="rounded-md bg-emerald-500/10 p-2">
              <p className="font-bold text-emerald-600 text-lg tabular-nums">{won}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Won</p>
            </div>
            <div className="rounded-md bg-rose-500/10 p-2">
              <p className="font-bold text-rose-600 text-lg tabular-nums">{lost}</p>
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">Lost</p>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 rounded-lg border bg-card p-4">
          <h4 className="text-sm font-semibold text-foreground mb-3">Win Rate Trend (12 mo)</h4>
          <div className="h-[260px]">
            {ratesWithData.length === 0 ? (
              <EmptyChart label="No closed deals in the last 12 months" />
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                  <ChartGrid />
                  <ChartXAxis dataKey="period" />
                  <ChartYAxis tickFormatter={(v: number) => `${v}%`} domain={[0, 100]} />
                  <ChartTooltip formatter={(v) => `${Number(v)}%`} />
                  <Line
                    type="monotone"
                    dataKey="rate"
                    stroke={PALETTE.orange}
                    strokeWidth={3}
                    dot={{ r: 4, fill: PALETTE.orange }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        <StatTile
          label="Quarter avg"
          value={isFinite(quarterAvg) && quarterAvg > 0 ? `${Math.round(quarterAvg)}%` : '—'}
          accent={themePrimary}
          icon={<BarChart3 className="h-4 w-4" />}
        />
        <StatTile
          label="Best month"
          value={ratesWithData.length ? `${Math.max(...ratesWithData)}%` : '—'}
          accent={PALETTE.green}
          icon={<Trophy className="h-4 w-4" />}
        />
        <StatTile
          label="Total closed"
          value={`${total}`}
          sub={`from ${totalProspects} deals`}
          accent={PALETTE.slate}
          icon={<Layers className="h-4 w-4" />}
        />
      </div>
    </DrillCard>
  )
}

/* ---------- Avg Deal drill ---------- */

function AvgDealDrill({ deals, themePrimary }: { deals: MemberDeal[]; themePrimary: string }) {
  const amounts = [...deals.map((d) => d.amount)].sort((a, b) => a - b)
  const median = amounts.length ? amounts[Math.floor(amounts.length / 2)] : 0
  const mean = amounts.length ? amounts.reduce((a, b) => a + b, 0) / amounts.length : 0
  const max = amounts[amounts.length - 1] ?? 0
  const min = amounts[0] ?? 0
  const q1 = amounts[Math.floor(amounts.length * 0.25)] ?? 0
  const q3 = amounts[Math.floor(amounts.length * 0.75)] ?? 0
  const iqr = q3 - q1
  const outliers = deals.filter((d) => d.amount > q3 + 1.5 * iqr || d.amount < q1 - 1.5 * iqr)

  const buckets = 8
  const step = (max - min) / Math.max(1, buckets)
  const dist = Array.from({ length: buckets }, (_, i) => {
    const from = min + step * i
    const to = i === buckets - 1 ? max : min + step * (i + 1)
    const count = deals.filter((d) =>
      d.amount >= from && (i === buckets - 1 ? d.amount <= to : d.amount < to),
    ).length
    return {
      range: formatCompact(from),
      count,
    }
  })

  return (
    <DrillCard
      title="Average Deal Size"
      subtitle="Distribution and outliers across deals"
      accent={PALETTE.cyan}
    >
      <div className="grid gap-3 md:grid-cols-4">
        <StatTile
          label="Mean"
          value={formatCompact(mean)}
          accent={themePrimary}
          icon={<BarChart3 className="h-4 w-4" />}
        />
        <StatTile
          label="Median"
          value={formatCompact(median)}
          accent={PALETTE.green}
          icon={<Target className="h-4 w-4" />}
        />
        <StatTile
          label="Range"
          value={amounts.length ? `${formatCompact(min)} – ${formatCompact(max)}` : '—'}
          accent={PALETTE.amber}
          icon={<Layers className="h-4 w-4" />}
        />
        <StatTile
          label="Outliers"
          value={`${outliers.length} deal${outliers.length === 1 ? '' : 's'}`}
          accent={PALETTE.rose}
          icon={<Sparkles className="h-4 w-4" />}
        />
      </div>

      <div className="rounded-lg border bg-card p-4">
        <h4 className="text-sm font-semibold text-foreground mb-3">Deal Size Distribution</h4>
        <div className="h-[240px]">
          {amounts.length === 0 ? (
            <EmptyChart label="No deals to visualize" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dist} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <ChartGrid />
                <ChartXAxis dataKey="range" />
                <ChartYAxis allowDecimals={false} />
                <ChartTooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {dist.map((_, i) => (
                    <Cell
                      key={i}
                      fill={i === Math.floor(dist.length / 2) ? PALETTE.green : PALETTE.cyan}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
        {amounts.length > 0 && (
          <div className="flex items-center gap-4 text-[11px] text-muted-foreground mt-2">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: PALETTE.green }} />
              Median bucket
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ background: PALETTE.cyan }} />
              Frequency
            </span>
          </div>
        )}
      </div>

      {outliers.length > 0 && (
        <div className="rounded-lg border bg-card p-4">
          <h4 className="text-sm font-semibold text-foreground mb-2">Outliers</h4>
          <p className="text-[11px] text-muted-foreground mb-3">
            Deals significantly above or below the typical range
          </p>
          <div className="space-y-1.5">
            {outliers.slice(0, 5).map((d) => (
              <div key={d.id} className="flex items-center justify-between text-sm py-1">
                <span className="truncate flex-1 text-foreground">{d.name}</span>
                <Badge
                  variant="outline"
                  className={cn(
                    'tabular-nums ml-2 font-semibold',
                    d.amount > q3 + 1.5 * iqr
                      ? 'border-emerald-500 text-emerald-600'
                      : 'border-rose-400 text-rose-600',
                  )}
                >
                  {formatCompact(d.amount)}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </DrillCard>
  )
}

/* ---------- Closed Value drill ---------- */

function ClosedValueDrill({
  monthly,
  wonValue,
  lostValue,
  themePrimary,
}: {
  monthly: MonthlyRevenuePoint[]
  wonValue: number
  lostValue: number
  themePrimary: string
}) {
  const cumulative = monthly.reduce<{ period: string; value: number; cumulative: number }[]>(
    (acc, m) => {
      const last = acc[acc.length - 1]?.cumulative ?? 0
      acc.push({ period: m.period, value: m.value, cumulative: last + m.value })
      return acc
    },
    [],
  )
  const totalClosed = wonValue + lostValue
  const hasData = monthly.some((m) => m.value > 0)
  const bestMonth = monthly.length ? Math.max(...monthly.map((m) => m.value)) : 0
  const avgMonth = monthly.length
    ? monthly.reduce((a, b) => a + b.value, 0) / monthly.length
    : 0

  return (
    <DrillCard title="Closed Value" subtitle="Revenue closed over time" accent={PALETTE.amber}>
      <div className="grid gap-3 md:grid-cols-3">
        <StatTile
          label="Total closed"
          value={formatCompact(totalClosed)}
          accent={PALETTE.amber}
          icon={<PiggyBank className="h-4 w-4" />}
        />
        <StatTile
          label="Best month"
          value={formatCompact(bestMonth)}
          accent={PALETTE.green}
          icon={<Trophy className="h-4 w-4" />}
        />
        <StatTile
          label="Avg / month"
          value={formatCompact(avgMonth)}
          accent={themePrimary}
          icon={<BarChart3 className="h-4 w-4" />}
        />
      </div>

      <div className="rounded-lg border bg-card p-4">
        <h4 className="text-sm font-semibold text-foreground mb-3">Monthly Revenue</h4>
        <div className="h-[260px]">
          {!hasData ? (
            <EmptyChart label="No closed revenue in the last 12 months" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthly} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <ChartGrid />
                <ChartXAxis dataKey="period" />
                <ChartYAxis tickFormatter={(v: number) => formatCompact(v)} />
                <ChartTooltip formatter={(v) => formatCurrency(Number(v))} />
                <Bar dataKey="value" fill={PALETTE.amber} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="rounded-lg border bg-card p-4">
        <h4 className="text-sm font-semibold text-foreground mb-3">Cumulative Closed Revenue</h4>
        <div className="h-[220px]">
          {!hasData ? (
            <EmptyChart label="No closed revenue in the last 12 months" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={cumulative} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="closedCumArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={PALETTE.amber} stopOpacity={0.4} />
                    <stop offset="100%" stopColor={PALETTE.amber} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <ChartGrid />
                <ChartXAxis dataKey="period" />
                <ChartYAxis tickFormatter={(v: number) => formatCompact(v)} />
                <ChartTooltip formatter={(v) => formatCurrency(Number(v))} />
                <Area
                  type="monotone"
                  dataKey="cumulative"
                  stroke={PALETTE.amber}
                  strokeWidth={2.5}
                  fill="url(#closedCumArea)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </DrillCard>
  )
}

/* ---------- Shared bits ---------- */

function DrillCard({
  title,
  subtitle,
  accent,
  children,
}: {
  title: string
  subtitle?: string
  accent: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-4 animate-in fade-in slide-in-from-top-3 duration-300">
      <div className="flex items-center gap-3">
        <div
          className="h-9 w-1.5 rounded-full"
          style={{ background: `linear-gradient(to bottom, ${accent}, ${accent}55)` }}
        />
        <div>
          <h3 className="text-base font-bold text-foreground tracking-tight">{title}</h3>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
        </div>
      </div>
      {children}
    </div>
  )
}

function StatTile({
  label,
  value,
  sub,
  accent,
  icon,
}: {
  label: string
  value: string
  sub?: string
  accent: string
  icon: React.ReactNode
}) {
  return (
    <div className="rounded-lg border bg-card p-4 relative overflow-hidden">
      <div
        className="absolute top-0 right-0 h-full w-1 opacity-60"
        style={{ background: `linear-gradient(to bottom, ${accent}, transparent)` }}
      />
      <div className="flex items-center gap-2">
        <div
          className="h-7 w-7 rounded-md flex items-center justify-center"
          style={{ background: `${accent}1F`, color: accent }}
        >
          {icon}
        </div>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
          {label}
        </p>
      </div>
      <p className="mt-2 text-xl font-bold tabular-nums text-foreground truncate">{value}</p>
      {sub && <p className="text-[11px] text-muted-foreground truncate mt-0.5">{sub}</p>}
    </div>
  )
}
