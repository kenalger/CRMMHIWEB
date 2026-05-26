import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Trophy,
  Target,
  CalendarRange,
  CalendarDays,
  ArrowUpRight,
  ChevronRight,
  Sparkles,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { dashboardService } from '@/services/dashboardService'
import { ROUTES } from '@/router/routes'
import type { AdminLandingResponse, LeaderboardMember } from '@/types/dashboard.types'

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

function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

export function AdminLanding() {
  const navigate = useNavigate()

  const [data, setData] = useState<AdminLandingResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)
    dashboardService
      .getAdminLanding()
      .then((res) => {
        if (cancelled) return
        setData(res.data)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(err instanceof Error ? err.message : 'Failed to load dashboard')
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  // Leaderboard excludes Admin / CoAdmin / Supervisor — sales reps only.
  const topTen = (data?.topMembers ?? []).filter(
    (m) => m.role !== 'Admin' && m.role !== 'CoAdmin' && m.role !== 'Supervisor',
  )

  return (
    <div className="space-y-6">
      {/* Revenue & active-deals tiles */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
        <RevenueTile
          icon={<CalendarRange className="h-4 w-4" />}
          label="YTD Revenue"
          sublabel="Year to date"
          value={isLoading ? null : formatCompact(data?.ytdRevenue ?? 0)}
          accent="bg-emerald-500"
          iconClass="bg-emerald-100 text-emerald-700"
        />
        <RevenueTile
          icon={<CalendarDays className="h-4 w-4" />}
          label="MTD Revenue"
          sublabel="Month to date"
          value={isLoading ? null : formatCompact(data?.mtdRevenue ?? 0)}
          accent="bg-sky-500"
          iconClass="bg-sky-100 text-sky-700"
        />
        <RevenueTile
          icon={<Target className="h-4 w-4" />}
          label="Total Active Deals"
          sublabel="Open across the org"
          value={isLoading ? null : (data?.totalActiveDeals ?? 0).toLocaleString()}
          accent="bg-amber-500"
          iconClass="bg-amber-100 text-amber-700"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {/* Embedded Leaderboard */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 pb-3">
          <div className="space-y-0.5">
            <CardTitle className="text-base flex items-center gap-2">
              <Trophy className="h-4 w-4 text-amber-500" />
              Top 10 Sales Leaderboard
            </CardTitle>
            <p className="text-xs text-muted-foreground">
              Ranked by won revenue (all time)
            </p>
          </div>
          <Badge variant="outline" className="text-xs hidden sm:inline-flex">
            <Sparkles className="h-3 w-3 mr-1" />
            Live
          </Badge>
        </CardHeader>
        <CardContent className="space-y-2">
          {isLoading && (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="h-9 w-9 rounded-full" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-3 w-32" />
                    <Skeleton className="h-2 w-20" />
                  </div>
                  <Skeleton className="h-3 w-16" />
                </div>
              ))}
            </div>
          )}

          {!isLoading && topTen.length === 0 && (
            <p className="py-6 text-center text-sm text-muted-foreground">
              No sales reps have closed any deals yet.
            </p>
          )}

          {!isLoading && topTen.length > 0 && (
            <LeaderboardList members={topTen} />
          )}

          <div className="pt-2 border-t">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-between"
              onClick={() => navigate(ROUTES.INSIGHTS)}
            >
              <span>View full leaderboard</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

function RevenueTile({
  icon,
  label,
  sublabel,
  value,
  accent,
  iconClass,
}: {
  icon: React.ReactNode
  label: string
  sublabel: string
  value: string | null
  accent: string
  iconClass: string
}) {
  return (
    <Card className="relative overflow-hidden border-border/60 shadow-sm">
      <div className={`absolute top-0 left-0 right-0 h-1 ${accent}`} />
      <CardContent className="pt-5 pb-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-[11px] text-muted-foreground/80 mt-0.5">{sublabel}</p>
          </div>
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconClass}`}>
            {icon}
          </div>
        </div>
        {value === null ? (
          <Skeleton className="h-8 w-28" />
        ) : (
          <p className="text-2xl font-bold tabular-nums text-foreground">{value}</p>
        )}
      </CardContent>
    </Card>
  )
}

function LeaderboardList({ members }: { members: LeaderboardMember[] }) {
  const max = Math.max(...members.map((m) => m.wonValue), 1)

  return (
    <div className="divide-y">
      {members.map((m, idx) => (
        <div
          key={m.userId}
          className="flex items-center gap-4 py-2.5 first:pt-0 last:pb-0"
        >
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
          <div className="hidden sm:block w-32">
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div
                className="h-full bg-emerald-500"
                style={{ width: `${Math.min(100, (m.wonValue / max) * 100)}%` }}
              />
            </div>
          </div>
          <div className="text-right min-w-[80px]">
            <p className="font-semibold text-sm tabular-nums">{formatCompact(m.wonValue)}</p>
            <p className="text-[10px] text-muted-foreground uppercase tracking-wide">
              Won
            </p>
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground/40 flex-shrink-0" />
        </div>
      ))}
    </div>
  )
}
