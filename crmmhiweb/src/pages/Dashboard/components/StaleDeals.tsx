import { useEffect, useState } from 'react'
import { AlertTriangle, TrendingUp } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { dashboardService } from '@/services/dashboardService'
import { ROUTES } from '@/router/routes'
import type { StaleDealItem, StaleDealsResponse } from '@/types/dashboard.types'

const STALE_DAYS = 3

function formatCurrency(value: number) {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(value)
}

function DealRow({ deal, onClick }: { deal: StaleDealItem; onClick: () => void }) {
  const contact = deal.personName || deal.companyName
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center justify-between gap-3 rounded-md border border-border/60 bg-card/50 px-3 py-2 text-left transition hover:border-primary/50 hover:bg-card"
    >
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className="truncate text-sm font-medium">{deal.name}</span>
          {deal.stageName && (
            <Badge variant="outline" className="shrink-0 text-[10px]">
              {deal.stageName}
            </Badge>
          )}
        </div>
        <div className="mt-0.5 truncate text-xs text-muted-foreground">
          {contact ?? '—'}
        </div>
      </div>
      <div className="text-right">
        <div className="text-sm font-semibold text-primary">{formatCurrency(deal.amount)}</div>
      </div>
    </button>
  )
}

function EmptyState({ label }: { label: string }) {
  return (
    <div className="rounded-md border border-dashed border-border/70 px-3 py-6 text-center text-xs text-muted-foreground">
      {label}
    </div>
  )
}

export function StaleDeals() {
  const navigate = useNavigate()
  const [data, setData] = useState<StaleDealsResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    dashboardService
      .getStaleDeals(STALE_DAYS)
      .then((res) => {
        if (!cancelled) setData(res.data)
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const goToDeal = (id: string) => navigate(`${ROUTES.OPPORTUNITIES}?dealId=${id}`)

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          Needs Attention
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* ── Deals with no activity ── */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-sm font-semibold">
              <TrendingUp className="h-3.5 w-3.5 text-muted-foreground" />
              No activity logged
            </h3>
            {!isLoading && data && (
              <span className="text-xs text-muted-foreground">
                {data.noActivity.length}
              </span>
            )}
          </div>
          {isLoading ? (
            <div className="space-y-2">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : !data || data.noActivity.length === 0 ? (
            <EmptyState label="Every deal you own has at least one activity logged." />
          ) : (
            <div className="space-y-1.5">
              {data.noActivity.slice(0, 5).map((d) => (
                <DealRow key={d.id} deal={d} onClick={() => goToDeal(d.id)} />
              ))}
              {data.noActivity.length > 5 && (
                <div className="pl-1 text-xs text-muted-foreground">
                  + {data.noActivity.length - 5} more
                </div>
              )}
            </div>
          )}
        </section>
      </CardContent>
    </Card>
  )
}
