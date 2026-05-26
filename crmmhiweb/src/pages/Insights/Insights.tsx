import { useEffect, useMemo, useState } from 'react'
import { format } from 'date-fns'
import type { DateRange } from 'react-day-picker'
import {
  Users,
  CircleDollarSign,
  Trophy,
  TrendingDown,
  Target,
  Briefcase,
  Sparkles,
  ChevronRight,
  ArrowUpRight,
  Flame,
  Snowflake,
  Activity as ActivityIcon,
  BarChart3,
  CalendarDays,
  X,
  Footprints,
  GitBranch,
  ListChecks,
} from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { useDashboardStore } from '@/store/useDashboardStore'
import { useAuthStore } from '@/store/useAuthStore'
import type {
  InsightsResponse,
  MemberInsight,
  RatingBreakdown,
  StatusBreakdown,
} from '@/types/dashboard.types'
import { MemberPerformanceModal } from './components/MemberPerformanceModal'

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

const STATUS_COLORS: Record<string, string> = {
  Won: 'bg-emerald-500',
  Lost: 'bg-rose-500',
  Open: 'bg-sky-500',
  Active: 'bg-sky-500',
  New: 'bg-violet-500',
  Negotiation: 'bg-amber-500',
  Proposal: 'bg-indigo-500',
  Qualified: 'bg-cyan-500',
}

const RATING_COLORS: Record<string, string> = {
  Hot: 'bg-rose-500',
  Warm: 'bg-amber-500',
  Cold: 'bg-sky-500',
}

function colorFor(map: Record<string, string>, key: string, fallback = 'bg-slate-400') {
  return map[key] ?? fallback
}

type DrillRow = {
  label: string
  primary: string
  secondary?: string
  pct?: number
  colorClass?: string
}

type DrillMetric = { label: string; value: string; tone?: 'default' | 'pos' | 'neg' | 'muted' }

type DrillPayload = {
  title: string
  description?: string
  metrics?: DrillMetric[]
  rows?: DrillRow[]
  emptyMessage?: string
}

export function Insights() {
  const { insights, isLoading, fetchInsights } = useDashboardStore()
  // Drill-down into a rep's full performance breakdown is gated to Admins
  // only — Co-admins and members see the leaderboard but cannot click rows.
  const isFullAdmin = useAuthStore((s) => s.user?.role) === 'Admin'
  const [drill, setDrill] = useState<DrillPayload | null>(null)
  const [memberDrill, setMemberDrill] = useState<MemberInsight | null>(null)
  const [preset, setPreset] = useState<DatePresetKey>('all')
  const [customRange, setCustomRange] = useState<DateRange | undefined>(undefined)

  const range = useMemo<DateRange | undefined>(
    () => (preset === 'custom' ? customRange : presetToRange(preset)),
    [preset, customRange],
  )

  useEffect(() => {
    const startISO = range?.from ? toISODate(range.from) : undefined
    const endISO = range?.to ? toISODate(range.to) : undefined
    void fetchInsights(startISO, endISO)
  }, [fetchInsights, range])

  const derived = useMemo(() => deriveMetrics(insights), [insights])

  const filterControl = (
    <DateRangeFilter
      preset={preset}
      onPresetChange={(p) => {
        setPreset(p)
        if (p !== 'custom') setCustomRange(undefined)
      }}
      customRange={customRange}
      onCustomRangeChange={(r) => {
        setCustomRange(r)
        setPreset('custom')
      }}
      effectiveRange={range}
    />
  )

  const description = describeRange(preset, range)

  if (isLoading && !insights) return <PageLoader />

  if (!insights)
    return (
      <div className="space-y-4 max-w-7xl">
        <PageHeader title="Insights" description="Business analytics and performance" action={filterControl} />
        <p className="text-muted-foreground">No insights data available.</p>
      </div>
    )

  const {
    wonCount,
    lostCount,
    openCount,
    closedCount,
    winRate,
    lossRate,
    avgWonDeal,
    avgPipelineDeal,
    avgPerMember,
    topPerformer,
    activeMembers,
  } = derived

  const reps = insights.memberInsights

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHeader
        title="Corporate Insights"
        description={description}
        action={
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs hidden sm:inline-flex">
              <Sparkles className="h-3 w-3 mr-1" />
              Live
            </Badge>
            {filterControl}
          </div>
        }
      />

      {/* Executive KPI strip */}
      <div className="grid gap-4 grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <KpiTile
          icon={<Users className="h-4 w-4" />}
          label="Total Contacts"
          value={insights.totalContacts.toLocaleString()}
          delta={
            insights.newContactsLast30Days > 0
              ? `+${insights.newContactsLast30Days} (30d)`
              : undefined
          }
          deltaTone="pos"
          onClick={() =>
            setDrill({
              title: 'Total Contacts',
              description: 'Composition of contacts in your organization',
              metrics: [
                { label: 'Total', value: insights.totalContacts.toLocaleString() },
                { label: 'Active', value: insights.activeContacts.toLocaleString(), tone: 'pos' },
                {
                  label: 'Inactive',
                  value: insights.inactiveContacts.toLocaleString(),
                  tone: 'muted',
                },
                {
                  label: 'New (last 30 days)',
                  value: insights.newContactsLast30Days.toLocaleString(),
                  tone: 'pos',
                },
              ],
              rows: [
                {
                  label: 'Active',
                  primary: insights.activeContacts.toLocaleString(),
                  secondary: formatPercent(
                    safePct(insights.activeContacts, insights.totalContacts),
                  ),
                  pct: safePct(insights.activeContacts, insights.totalContacts),
                  colorClass: 'bg-emerald-500',
                },
                {
                  label: 'Inactive',
                  primary: insights.inactiveContacts.toLocaleString(),
                  secondary: formatPercent(
                    safePct(insights.inactiveContacts, insights.totalContacts),
                  ),
                  pct: safePct(insights.inactiveContacts, insights.totalContacts),
                  colorClass: 'bg-slate-400',
                },
              ],
            })
          }
        />

        <KpiTile
          icon={<CircleDollarSign className="h-4 w-4" />}
          label="Total Pipeline"
          value={formatCompact(insights.totalPipelineValue)}
          delta={`${insights.totalProspects.toLocaleString()} deals`}
          deltaTone="muted"
          onClick={() =>
            setDrill({
              title: 'Total Pipeline',
              description: 'Aggregate value of every recorded deal',
              metrics: [
                { label: 'Pipeline value', value: formatCurrency(insights.totalPipelineValue) },
                { label: 'Total deals', value: insights.totalProspects.toLocaleString() },
                {
                  label: 'Avg. deal size',
                  value: formatCurrency(avgPipelineDeal),
                  tone: 'muted',
                },
              ],
              rows: insights.prospectsByStatus.map((s) => ({
                label: s.status,
                primary: formatCompact(s.totalAmount),
                secondary: `${s.count} deals`,
                pct: safePct(s.totalAmount, insights.totalPipelineValue),
                colorClass: colorFor(STATUS_COLORS, s.status),
              })),
            })
          }
        />

        <KpiTile
          icon={<Trophy className="h-4 w-4 text-emerald-500" />}
          label="Won Value"
          value={formatCompact(insights.wonValue)}
          delta={`${formatPercent(winRate)} win rate`}
          deltaTone="pos"
          onClick={() =>
            setDrill({
              title: 'Won Deals',
              description: 'Deals successfully closed',
              metrics: [
                { label: 'Won value', value: formatCurrency(insights.wonValue), tone: 'pos' },
                { label: 'Won deals', value: wonCount.toLocaleString() },
                { label: 'Win rate', value: formatPercent(winRate), tone: 'pos' },
                {
                  label: 'Avg. won deal',
                  value: formatCurrency(avgWonDeal),
                },
              ],
              rows: reps
                .filter((m) => m.wonValue > 0)
                .sort((a, b) => b.wonValue - a.wonValue)
                .map((m) => ({
                  label: `${m.firstName} ${m.lastName}`,
                  primary: formatCompact(m.wonValue),
                  secondary: m.role,
                  pct: safePct(m.wonValue, insights.wonValue),
                  colorClass: 'bg-emerald-500',
                })),
              emptyMessage: 'No closed-won deals yet.',
            })
          }
        />

        <KpiTile
          icon={<TrendingDown className="h-4 w-4 text-rose-500" />}
          label="Lost Value"
          value={formatCompact(insights.lostValue)}
          delta={`${lostCount} deals · ${formatPercent(lossRate)}`}
          deltaTone="neg"
          onClick={() =>
            setDrill({
              title: 'Lost Deals',
              description: 'Deals closed without winning',
              metrics: [
                { label: 'Lost value', value: formatCurrency(insights.lostValue), tone: 'neg' },
                { label: 'Lost deals', value: lostCount.toLocaleString() },
                { label: 'Loss rate', value: formatPercent(lossRate), tone: 'neg' },
              ],
              rows: reps
                .filter((m) => m.lostValue > 0)
                .sort((a, b) => b.lostValue - a.lostValue)
                .map((m) => ({
                  label: `${m.firstName} ${m.lastName}`,
                  primary: formatCompact(m.lostValue),
                  secondary: m.role,
                  pct: safePct(m.lostValue, insights.lostValue),
                  colorClass: 'bg-rose-500',
                })),
              emptyMessage: 'No closed-lost deals yet.',
            })
          }
        />

        <KpiTile
          icon={<Target className="h-4 w-4 text-sky-500" />}
          label="Open Pipeline"
          value={formatCompact(insights.openValue)}
          delta={`${openCount} active deals`}
          deltaTone="default"
          onClick={() =>
            setDrill({
              title: 'Open Pipeline',
              description: 'Deals still in flight, awaiting close',
              metrics: [
                { label: 'Open value', value: formatCurrency(insights.openValue) },
                { label: 'Open deals', value: openCount.toLocaleString() },
                {
                  label: 'Share of pipeline',
                  value: formatPercent(safePct(insights.openValue, insights.totalPipelineValue)),
                },
              ],
              rows: insights.prospectsByStatus
                .filter((s) => s.status !== 'Won' && s.status !== 'Lost')
                .map((s) => ({
                  label: s.status,
                  primary: formatCompact(s.totalAmount),
                  secondary: `${s.count} deals`,
                  pct: safePct(s.totalAmount, insights.openValue),
                  colorClass: colorFor(STATUS_COLORS, s.status, 'bg-sky-500'),
                })),
              emptyMessage: 'No open deals.',
            })
          }
        />

        <KpiTile
          icon={<Briefcase className="h-4 w-4" />}
          label="Team"
          value={activeMembers.toLocaleString()}
          delta={`${formatCompact(avgPerMember)} avg / rep`}
          deltaTone="muted"
          onClick={() =>
            setDrill({
              title: 'Team Capacity',
              description: 'Active sellers and average pipeline per rep',
              metrics: [
                { label: 'Active reps', value: activeMembers.toLocaleString() },
                { label: 'Total members', value: insights.totalMembers.toLocaleString() },
                { label: 'Avg. pipeline / rep', value: formatCurrency(avgPerMember) },
                {
                  label: 'Top performer',
                  value: topPerformer
                    ? `${topPerformer.firstName} ${topPerformer.lastName}`
                    : '—',
                  tone: 'pos',
                },
              ],
              rows: reps
                .sort((a, b) => b.pipelineValue - a.pipelineValue)
                .map((m) => ({
                  label: `${m.firstName} ${m.lastName}`,
                  primary: formatCompact(m.pipelineValue),
                  secondary: `${m.prospectsCount} deals · ${m.role}`,
                  pct: safePct(m.pipelineValue, insights.totalPipelineValue),
                  colorClass: 'bg-indigo-500',
                })),
              emptyMessage: 'No active reps.',
            })
          }
        />
      </div>

      {/* Pipeline composition stacked bar */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
          <div className="space-y-0.5">
            <CardTitle className="text-base">Pipeline Composition</CardTitle>
            <p className="text-xs text-muted-foreground">
              Won, lost, and open share of total pipeline value
            </p>
          </div>
          <BarChart3 className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent className="space-y-4">
          <StackedBar
            total={insights.totalPipelineValue}
            segments={[
              {
                label: 'Won',
                value: insights.wonValue,
                colorClass: 'bg-emerald-500',
                onClick: () =>
                  setDrill({
                    title: 'Won — Composition Detail',
                    description: 'Share of pipeline value already won',
                    metrics: [
                      { label: 'Value', value: formatCurrency(insights.wonValue), tone: 'pos' },
                      { label: 'Deals', value: wonCount.toLocaleString() },
                      {
                        label: 'Share of pipeline',
                        value: formatPercent(
                          safePct(insights.wonValue, insights.totalPipelineValue),
                        ),
                      },
                    ],
                  }),
              },
              {
                label: 'Open',
                value: insights.openValue,
                colorClass: 'bg-sky-500',
                onClick: () =>
                  setDrill({
                    title: 'Open — Composition Detail',
                    description: 'Share of pipeline still in motion',
                    metrics: [
                      { label: 'Value', value: formatCurrency(insights.openValue) },
                      { label: 'Deals', value: openCount.toLocaleString() },
                      {
                        label: 'Share of pipeline',
                        value: formatPercent(
                          safePct(insights.openValue, insights.totalPipelineValue),
                        ),
                      },
                    ],
                  }),
              },
              {
                label: 'Lost',
                value: insights.lostValue,
                colorClass: 'bg-rose-500',
                onClick: () =>
                  setDrill({
                    title: 'Lost — Composition Detail',
                    description: 'Share of pipeline value lost',
                    metrics: [
                      {
                        label: 'Value',
                        value: formatCurrency(insights.lostValue),
                        tone: 'neg',
                      },
                      { label: 'Deals', value: lostCount.toLocaleString() },
                      {
                        label: 'Share of pipeline',
                        value: formatPercent(
                          safePct(insights.lostValue, insights.totalPipelineValue),
                        ),
                      },
                    ],
                  }),
              },
            ]}
          />
          <div className="grid grid-cols-3 gap-4 pt-1 border-t">
            <KpiInline label="Win rate" value={formatPercent(winRate)} tone="pos" />
            <KpiInline label="Closed deals" value={closedCount.toLocaleString()} />
            <KpiInline label="Avg. won deal" value={formatCompact(avgWonDeal)} />
          </div>
        </CardContent>
      </Card>

      {/* Movement of Sales Representative */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
          <div className="space-y-0.5">
            <CardTitle className="text-base">Movement of Sales Representative</CardTitle>
            <p className="text-xs text-muted-foreground">
              Activity, stage progressions, and logged actions across the selected period
            </p>
          </div>
          <Footprints className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-3">
            <MovementTile
              icon={<Footprints className="h-4 w-4" />}
              label="Movement of Sales Representative"
              value={(insights.movementOfSalesRepresentative ?? 0).toLocaleString()}
              accent="bg-[#1F8EAA]"
              valueColor="text-[#1F8EAA]"
            />
            <MovementTile
              icon={<GitBranch className="h-4 w-4" />}
              label="Stage Movements"
              value={(insights.stageMovements ?? 0).toLocaleString()}
              accent="bg-[#F7782A]"
              valueColor="text-[#F7782A]"
            />
            <MovementTile
              icon={<ListChecks className="h-4 w-4" />}
              label="Activities Logged"
              value={(insights.activitiesLogged ?? 0).toLocaleString()}
              accent="bg-[#5BBB6A]"
              valueColor="text-[#5BBB6A]"
            />
          </div>
        </CardContent>
      </Card>

      {/* Breakdowns */}
      <div className="grid gap-6 md:grid-cols-2">
        <BreakdownCard
          title="Deals by Status"
          icon={<ActivityIcon className="h-4 w-4 text-muted-foreground" />}
          rows={insights.prospectsByStatus.map((s) => ({
            key: s.status,
            label: s.status,
            primary: s.count.toLocaleString(),
            secondary: formatCompact(s.totalAmount),
            pct: safePct(s.count, insights.totalProspects),
            colorClass: colorFor(STATUS_COLORS, s.status),
          }))}
          emptyMessage="No deals recorded."
          onRowClick={(key) => {
            const s = insights.prospectsByStatus.find((x) => x.status === key)
            if (!s) return
            setDrill({
              title: `Status: ${s.status}`,
              description: 'Detailed breakdown for this status segment',
              metrics: [
                { label: 'Deals', value: s.count.toLocaleString() },
                { label: 'Value', value: formatCurrency(s.totalAmount) },
                {
                  label: 'Share by count',
                  value: formatPercent(safePct(s.count, insights.totalProspects)),
                },
                {
                  label: 'Share by value',
                  value: formatPercent(
                    safePct(s.totalAmount, insights.totalPipelineValue),
                  ),
                },
                {
                  label: 'Avg. deal size',
                  value: s.count ? formatCurrency(s.totalAmount / s.count) : '—',
                  tone: 'muted',
                },
              ],
            })
          }}
        />

        <BreakdownCard
          title="Deals by Rating"
          icon={<Flame className="h-4 w-4 text-muted-foreground" />}
          rows={insights.prospectsByRating.map((r) => ({
            key: r.rating,
            label: r.rating,
            primary: r.count.toLocaleString(),
            secondary: formatCompact(r.totalAmount),
            pct: safePct(r.count, insights.totalProspects),
            colorClass: colorFor(RATING_COLORS, r.rating),
            leadingIcon:
              r.rating === 'Hot' ? (
                <Flame className="h-3.5 w-3.5 text-rose-500" />
              ) : r.rating === 'Cold' ? (
                <Snowflake className="h-3.5 w-3.5 text-sky-500" />
              ) : undefined,
          }))}
          emptyMessage="No ratings recorded."
          onRowClick={(key) => {
            const r = insights.prospectsByRating.find((x) => x.rating === key)
            if (!r) return
            setDrill({
              title: `Rating: ${r.rating}`,
              description: 'Detailed breakdown for this rating segment',
              metrics: [
                { label: 'Deals', value: r.count.toLocaleString() },
                { label: 'Value', value: formatCurrency(r.totalAmount) },
                {
                  label: 'Share by count',
                  value: formatPercent(safePct(r.count, insights.totalProspects)),
                },
                {
                  label: 'Share by value',
                  value: formatPercent(
                    safePct(r.totalAmount, insights.totalPipelineValue),
                  ),
                },
                {
                  label: 'Avg. deal size',
                  value: r.count ? formatCurrency(r.totalAmount / r.count) : '—',
                  tone: 'muted',
                },
              ],
            })
          }}
        />
      </div>

      {/* Team performance leaderboard */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
          <div className="space-y-0.5">
            <CardTitle className="text-base">Team Performance Leaderboard</CardTitle>
            <p className="text-xs text-muted-foreground">
              {isFullAdmin
                ? 'Click any rep for a full performance breakdown'
                : 'Only Admins can open a rep’s full performance breakdown'}
            </p>
          </div>
          <Trophy className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="pipeline">
            <TabsList className="grid w-full max-w-sm grid-cols-2">
              <TabsTrigger value="pipeline">By Pipeline &amp; Deals</TabsTrigger>
              <TabsTrigger value="won">By Won</TabsTrigger>
            </TabsList>
            <TabsContent value="pipeline" className="mt-4">
              <Leaderboard
                members={reps
                  .filter((m) => m.role !== 'Admin' && m.role !== 'CoAdmin' && m.role !== 'Supervisor')
                  .sort((a, b) => b.pipelineValue - a.pipelineValue)}
                metricKey="pipelineValue"
                secondaryMetricKey="prospectsCount"
                onSelect={(m) => setMemberDrill(m)}
                canDrill={isFullAdmin}
              />
            </TabsContent>
            <TabsContent value="won" className="mt-4">
              <Leaderboard
                members={reps
                  .filter((m) => m.role !== 'Admin' && m.role !== 'CoAdmin' && m.role !== 'Supervisor')
                  .sort((a, b) => b.wonValue - a.wonValue)}
                metricKey="wonValue"
                onSelect={(m) => setMemberDrill(m)}
                canDrill={isFullAdmin}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <DrillDialog
        payload={drill}
        onClose={() => setDrill(null)}
      />

      <MemberPerformanceModal
        open={!!memberDrill}
        onClose={() => setMemberDrill(null)}
        member={memberDrill}
        isTopPerformer={
          !!memberDrill && !!topPerformer && memberDrill.userId === topPerformer.userId
        }
      />
    </div>
  )
}

/* ---------- subcomponents ---------- */

function KpiTile({
  icon,
  label,
  value,
  delta,
  deltaTone = 'default',
  onClick,
}: {
  icon: React.ReactNode
  label: string
  value: string
  delta?: string
  deltaTone?: 'default' | 'pos' | 'neg' | 'muted'
  onClick: () => void
}) {
  const deltaColor =
    deltaTone === 'pos'
      ? 'text-emerald-600'
      : deltaTone === 'neg'
        ? 'text-rose-600'
        : deltaTone === 'muted'
          ? 'text-muted-foreground'
          : 'text-foreground/80'
  return (
    <button
      type="button"
      onClick={onClick}
      className="group text-left rounded-lg border bg-card p-4 transition-colors hover:bg-accent/40 hover:border-foreground/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground font-medium">
          <span className="text-muted-foreground">{icon}</span>
          {label}
        </div>
        <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
      </div>
      <div className="mt-2 text-2xl font-bold tabular-nums">{value}</div>
      {delta && <div className={`mt-1 text-xs ${deltaColor}`}>{delta}</div>}
    </button>
  )
}

function MovementTile({
  icon,
  label,
  value,
  accent,
  valueColor,
}: {
  icon: React.ReactNode
  label: string
  value: string
  accent: string
  valueColor: string
}) {
  return (
    <div className="relative overflow-hidden rounded-lg border bg-card p-4">
      <div className={`absolute top-0 left-0 right-0 h-1 ${accent}`} />
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground font-medium">
        <span className="text-muted-foreground">{icon}</span>
        {label}
      </div>
      <div className={`mt-2 text-2xl font-bold tabular-nums ${valueColor}`}>{value}</div>
    </div>
  )
}

function KpiInline({
  label,
  value,
  tone = 'default',
}: {
  label: string
  value: string
  tone?: 'default' | 'pos' | 'neg' | 'muted'
}) {
  const color =
    tone === 'pos'
      ? 'text-emerald-600'
      : tone === 'neg'
        ? 'text-rose-600'
        : tone === 'muted'
          ? 'text-muted-foreground'
          : 'text-foreground'
  return (
    <div className="space-y-0.5">
      <p className="text-xs text-muted-foreground uppercase tracking-wide">{label}</p>
      <p className={`text-sm font-semibold tabular-nums ${color}`}>{value}</p>
    </div>
  )
}

function StackedBar({
  total,
  segments,
}: {
  total: number
  segments: Array<{ label: string; value: number; colorClass: string; onClick?: () => void }>
}) {
  const safeTotal = total > 0 ? total : 1
  return (
    <div className="space-y-3">
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
        {segments.map((s) => {
          const w = (s.value / safeTotal) * 100
          if (w <= 0) return null
          return (
            <button
              key={s.label}
              type="button"
              onClick={s.onClick}
              style={{ width: `${w}%` }}
              className={`${s.colorClass} h-full transition-opacity hover:opacity-80`}
              title={`${s.label} · ${formatCompact(s.value)} (${formatPercent((s.value / safeTotal) * 100)})`}
            />
          )
        })}
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
        {segments.map((s) => {
          const pct = (s.value / safeTotal) * 100
          return (
            <button
              key={s.label}
              type="button"
              onClick={s.onClick}
              className="flex items-center gap-2 hover:text-foreground transition-colors"
            >
              <span className={`h-2 w-2 rounded-full ${s.colorClass}`} />
              <span className="font-medium">{s.label}</span>
              <span className="text-muted-foreground tabular-nums">
                {formatCompact(s.value)} · {formatPercent(pct)}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function BreakdownCard({
  title,
  icon,
  rows,
  emptyMessage,
  onRowClick,
}: {
  title: string
  icon?: React.ReactNode
  rows: Array<{
    key: string
    label: string
    primary: string
    secondary?: string
    pct: number
    colorClass: string
    leadingIcon?: React.ReactNode
  }>
  emptyMessage: string
  onRowClick: (key: string) => void
}) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
        <CardTitle className="text-base">{title}</CardTitle>
        {icon}
      </CardHeader>
      <CardContent className="space-y-2">
        {rows.length === 0 && (
          <p className="text-sm text-muted-foreground py-2">{emptyMessage}</p>
        )}
        {rows.map((r) => (
          <button
            key={r.key}
            type="button"
            onClick={() => onRowClick(r.key)}
            className="w-full text-left rounded-md p-2 -mx-2 transition-colors hover:bg-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="flex items-center justify-between text-sm mb-1.5">
              <span className="flex items-center gap-1.5 font-medium">
                {r.leadingIcon}
                {r.label}
              </span>
              <span className="flex items-center gap-3 text-xs">
                <span className="text-muted-foreground tabular-nums">{r.secondary}</span>
                <span className="font-semibold tabular-nums">{r.primary}</span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div
                className={`h-full ${r.colorClass} transition-[width]`}
                style={{ width: `${Math.min(100, r.pct)}%` }}
              />
            </div>
          </button>
        ))}
      </CardContent>
    </Card>
  )
}

function Leaderboard({
  members,
  metricKey,
  secondaryMetricKey,
  onSelect,
  canDrill,
}: {
  members: MemberInsight[]
  metricKey: 'pipelineValue' | 'wonValue' | 'prospectsCount'
  secondaryMetricKey?: 'pipelineValue' | 'wonValue' | 'prospectsCount'
  onSelect: (m: MemberInsight) => void
  canDrill: boolean
}) {
  if (members.length === 0)
    return <p className="text-sm text-muted-foreground py-2">No team data available.</p>

  const max = Math.max(...members.map((m) => Number(m[metricKey])), 1)

  const metricLabel = (key: 'pipelineValue' | 'wonValue' | 'prospectsCount') =>
    key === 'pipelineValue' ? 'Pipeline' : key === 'wonValue' ? 'Won' : 'Deals'

  const formatMetric = (key: 'pipelineValue' | 'wonValue' | 'prospectsCount', value: number) =>
    key === 'prospectsCount' ? value.toLocaleString() : formatCompact(value)

  return (
    <div className="divide-y">
      {members.map((m, idx) => {
        const value = Number(m[metricKey])
        const display = formatMetric(metricKey, value)
        const secondaryValue = secondaryMetricKey ? Number(m[secondaryMetricKey]) : null
        const secondaryDisplay =
          secondaryMetricKey && secondaryValue !== null
            ? formatMetric(secondaryMetricKey, secondaryValue)
            : null
        // Non-admins see the same row laid out as a static div so it does not
        // appear interactive (no hover, no focus ring, no pointer cursor).
        const Row = canDrill ? 'button' : 'div'
        const interactiveProps = canDrill
          ? {
              type: 'button' as const,
              onClick: () => onSelect(m),
              className:
                'w-full flex items-center gap-4 py-3 first:pt-0 last:pb-0 text-left transition-colors hover:bg-accent/30 rounded-md px-2 -mx-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer',
            }
          : {
              className:
                'w-full flex items-center gap-4 py-3 first:pt-0 last:pb-0 text-left rounded-md px-2 -mx-2 cursor-default',
            }
        return (
          <Row key={m.userId} {...interactiveProps}>
            <div className="w-6 text-xs font-bold text-muted-foreground tabular-nums">
              {idx + 1}
            </div>
            <Avatar className="h-9 w-9 flex-shrink-0">
              <AvatarFallback className="text-sm">
                {getInitials(m.firstName, m.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="font-semibold text-sm truncate">
                  {m.firstName} {m.lastName}
                </p>
                {idx === 0 && (
                  <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                    Top
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground capitalize">{m.role}</p>
            </div>
            <div className="hidden sm:block w-40">
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-indigo-500"
                  style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
                />
              </div>
            </div>
            <div className="text-right min-w-[88px]">
              <p className="font-semibold text-sm tabular-nums">{display}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
                {metricLabel(metricKey)}
              </p>
              {secondaryDisplay && secondaryMetricKey && (
                <p className="mt-1 text-[11px] text-muted-foreground tabular-nums">
                  <span className="font-semibold text-foreground">{secondaryDisplay}</span>{' '}
                  <span className="uppercase tracking-wide">{metricLabel(secondaryMetricKey)}</span>
                </p>
              )}
            </div>
            {canDrill && (
              <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
            )}
          </Row>
        )
      })}
    </div>
  )
}

function DrillDialog({
  payload,
  onClose,
}: {
  payload: DrillPayload | null
  onClose: () => void
}) {
  return (
    <Dialog open={!!payload} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
        {payload && (
          <>
            <DialogHeader>
              <DialogTitle>{payload.title}</DialogTitle>
              {payload.description && (
                <DialogDescription>{payload.description}</DialogDescription>
              )}
            </DialogHeader>

            {payload.metrics && payload.metrics.length > 0 && (
              <div className="grid grid-cols-2 gap-4 py-2">
                {payload.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-md border bg-muted/30 p-3 space-y-0.5"
                  >
                    <p className="text-xs uppercase tracking-wide text-muted-foreground">
                      {m.label}
                    </p>
                    <p
                      className={`text-base font-semibold tabular-nums ${
                        m.tone === 'pos'
                          ? 'text-emerald-600'
                          : m.tone === 'neg'
                            ? 'text-rose-600'
                            : m.tone === 'muted'
                              ? 'text-muted-foreground'
                              : ''
                      }`}
                    >
                      {m.value}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {payload.rows && payload.rows.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Breakdown
                </p>
                {payload.rows.map((r, i) => (
                  <div key={`${r.label}-${i}`} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{r.label}</span>
                      <span className="flex items-center gap-3 text-xs">
                        {r.secondary && (
                          <span className="text-muted-foreground tabular-nums">
                            {r.secondary}
                          </span>
                        )}
                        <span className="font-semibold tabular-nums">{r.primary}</span>
                      </span>
                    </div>
                    {r.pct !== undefined && (
                      <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div
                          className={`h-full ${r.colorClass ?? 'bg-foreground/40'}`}
                          style={{ width: `${Math.min(100, r.pct)}%` }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {payload.rows && payload.rows.length === 0 && payload.emptyMessage && (
              <p className="text-sm text-muted-foreground py-2">{payload.emptyMessage}</p>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

/* ---------- helpers ---------- */

function safePct(part: number, whole: number) {
  if (!whole) return 0
  return (part / whole) * 100
}

function deriveMetrics(insights: InsightsResponse | null) {
  if (!insights)
    return {
      wonCount: 0,
      lostCount: 0,
      openCount: 0,
      closedCount: 0,
      winRate: 0,
      lossRate: 0,
      avgWonDeal: 0,
      avgPipelineDeal: 0,
      avgPerMember: 0,
      topPerformer: null as MemberInsight | null,
      activeMembers: 0,
    }

  const wonCount = countOf(insights.prospectsByStatus, 'Won')
  const lostCount = countOf(insights.prospectsByStatus, 'Lost')
  const closedCount = wonCount + lostCount
  const openCount = Math.max(insights.totalProspects - closedCount, 0)
  const winRate = closedCount > 0 ? (wonCount / closedCount) * 100 : 0
  const lossRate = closedCount > 0 ? (lostCount / closedCount) * 100 : 0
  const avgWonDeal = wonCount > 0 ? insights.wonValue / wonCount : 0
  const avgPipelineDeal =
    insights.totalProspects > 0 ? insights.totalPipelineValue / insights.totalProspects : 0

  const reps = insights.memberInsights
  const activeMembers = reps.filter(
    (m) => m.prospectsCount > 0 || m.contactsCount > 0,
  ).length
  const avgPerMember = reps.length > 0 ? insights.totalPipelineValue / reps.length : 0
  const topPerformer =
    reps.length > 0
      ? reps.reduce((best, cur) =>
          cur.pipelineValue > (best?.pipelineValue ?? -1) ? cur : best,
        )
      : null

  return {
    wonCount,
    lostCount,
    openCount,
    closedCount,
    winRate,
    lossRate,
    avgWonDeal,
    avgPipelineDeal,
    avgPerMember,
    topPerformer,
    activeMembers,
  }
}

function countOf(rows: StatusBreakdown[] | RatingBreakdown[], key: string): number {
  for (const r of rows as Array<StatusBreakdown | RatingBreakdown>) {
    if ('status' in r && r.status === key) return r.count
    if ('rating' in r && r.rating === key) return r.count
  }
  return 0
}

/* ---------- date range filter ---------- */

type DatePresetKey =
  | 'today'
  | 'last7'
  | 'last30'
  | 'last90'
  | 'mtd'
  | 'qtd'
  | 'ytd'
  | 'all'
  | 'custom'

const PRESET_LABELS: Record<DatePresetKey, string> = {
  today: 'Today',
  last7: 'Last 7 days',
  last30: 'Last 30 days',
  last90: 'Last 90 days',
  mtd: 'Month to date',
  qtd: 'Quarter to date',
  ytd: 'Year to date',
  all: 'All time',
  custom: 'Custom range',
}

function startOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(0, 0, 0, 0)
  return x
}

function endOfDay(d: Date) {
  const x = new Date(d)
  x.setHours(23, 59, 59, 999)
  return x
}

function presetToRange(key: DatePresetKey): DateRange | undefined {
  const now = new Date()
  const today = startOfDay(now)
  switch (key) {
    case 'today':
      return { from: today, to: endOfDay(today) }
    case 'last7': {
      const from = new Date(today)
      from.setDate(from.getDate() - 6)
      return { from, to: endOfDay(today) }
    }
    case 'last30': {
      const from = new Date(today)
      from.setDate(from.getDate() - 29)
      return { from, to: endOfDay(today) }
    }
    case 'last90': {
      const from = new Date(today)
      from.setDate(from.getDate() - 89)
      return { from, to: endOfDay(today) }
    }
    case 'mtd':
      return { from: new Date(now.getFullYear(), now.getMonth(), 1), to: endOfDay(today) }
    case 'qtd': {
      const q = Math.floor(now.getMonth() / 3)
      return { from: new Date(now.getFullYear(), q * 3, 1), to: endOfDay(today) }
    }
    case 'ytd':
      return { from: new Date(now.getFullYear(), 0, 1), to: endOfDay(today) }
    case 'all':
    case 'custom':
    default:
      return undefined
  }
}

function toISODate(d: Date): string {
  return format(d, 'yyyy-MM-dd')
}

function describeRange(preset: DatePresetKey, range: DateRange | undefined): string {
  const base = 'Organization-wide performance, pipeline health, and team contribution'
  if (preset === 'all' || !range?.from) return `${base} · All time`
  const fromLabel = format(range.from, 'MMM d, yyyy')
  const toLabel = range.to ? format(range.to, 'MMM d, yyyy') : fromLabel
  if (preset === 'custom') return `${base} · ${fromLabel} – ${toLabel}`
  return `${base} · ${PRESET_LABELS[preset]} (${fromLabel} – ${toLabel})`
}

function DateRangeFilter({
  preset,
  onPresetChange,
  customRange,
  onCustomRangeChange,
  effectiveRange,
}: {
  preset: DatePresetKey
  onPresetChange: (p: DatePresetKey) => void
  customRange: DateRange | undefined
  onCustomRangeChange: (r: DateRange | undefined) => void
  effectiveRange: DateRange | undefined
}) {
  const [open, setOpen] = useState(false)

  const triggerLabel = (() => {
    if (preset === 'all') return 'All time'
    if (preset === 'custom') {
      if (!customRange?.from) return 'Pick range'
      const f = format(customRange.from, 'MMM d')
      const t = customRange.to ? format(customRange.to, 'MMM d, yyyy') : f
      return `${f} – ${t}`
    }
    if (effectiveRange?.from && effectiveRange?.to) {
      return `${format(effectiveRange.from, 'MMM d')} – ${format(effectiveRange.to, 'MMM d')}`
    }
    return PRESET_LABELS[preset]
  })()

  const showClear = preset !== 'all'

  return (
    <div className="flex items-center gap-2">
      <Select value={preset} onValueChange={(v) => onPresetChange(v as DatePresetKey)}>
        <SelectTrigger className="h-9 w-[160px] text-xs">
          <SelectValue placeholder="Date range" />
        </SelectTrigger>
        <SelectContent>
          {(
            [
              'today',
              'last7',
              'last30',
              'last90',
              'mtd',
              'qtd',
              'ytd',
              'all',
              'custom',
            ] as DatePresetKey[]
          ).map((k) => (
            <SelectItem key={k} value={k} className="text-xs">
              {PRESET_LABELS[k]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-9 px-3 gap-2 text-xs font-normal"
          >
            <CalendarDays className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{triggerLabel}</span>
            <span className="md:hidden">Range</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="end">
          <Calendar
            mode="range"
            selected={preset === 'custom' ? customRange : effectiveRange}
            onSelect={(r) => {
              onCustomRangeChange(r)
              if (r?.from && r?.to) setOpen(false)
            }}
            numberOfMonths={2}
            defaultMonth={effectiveRange?.from ?? new Date()}
          />
        </PopoverContent>
      </Popover>

      {showClear && (
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9"
          onClick={() => {
            onPresetChange('all')
            onCustomRangeChange(undefined)
          }}
          title="Clear date filter"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  )
}
