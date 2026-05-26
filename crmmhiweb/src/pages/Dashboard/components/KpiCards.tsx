import { Users, TrendingUp, TrendingDown } from 'lucide-react'

const PhpIcon = ({ className }: { className?: string }) => (
  <span className={className}>₱</span>
)
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import type { DashboardSummary } from '@/types/dashboard.types'

interface KpiCardsProps {
  summary: DashboardSummary | null
  isLoading: boolean
}

const cardConfig = [
  {
    title: 'Total Contacts',
    key: 'peopleCount' as const,
    changeKey: 'peopleChange' as const,
    icon: Users,
    format: (n: number) => n.toLocaleString(),
    iconClass: 'bg-blue-100 text-blue-600',
    accentClass: 'bg-blue-500',
  },
  {
    title: 'Deals',
    key: 'opportunitiesCount' as const,
    changeKey: 'opportunitiesChange' as const,
    icon: TrendingUp,
    format: (n: number) => n.toLocaleString(),
    iconClass: 'bg-amber-100 text-amber-600',
    accentClass: 'bg-amber-500',
  },
  {
    title: 'Pipeline Value',
    key: 'activeOpportunitiesAmount' as const,
    changeKey: undefined,
    icon: PhpIcon,
    format: (n: number) =>
      n.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }),
    iconClass: 'bg-primary/10 text-primary',
    accentClass: 'bg-primary',
  },
]

export function KpiCards({ summary, isLoading }: KpiCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {cardConfig.map(({ title, key, changeKey, icon: Icon, format, iconClass, accentClass }) => {
        const change = changeKey && summary ? summary[changeKey] : undefined

        return (
          <Card key={title} className="relative overflow-hidden border-border/60 shadow-sm">
            <div className={`absolute top-0 left-0 right-0 h-1 ${accentClass}`} />
            <CardContent className="pt-5 pb-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-medium text-muted-foreground">{title}</p>
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${iconClass}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              {isLoading ? (
                <Skeleton className="h-8 w-28" />
              ) : (
                <div className="flex items-end gap-2">
                  <p className="text-2xl font-bold text-foreground">
                    {format(summary?.[key] ?? 0)}
                  </p>
                  {change != null && change !== 0 && (
                    <span
                      className={`inline-flex items-center gap-0.5 text-xs font-medium px-1.5 py-0.5 rounded-full ${
                        change > 0
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {change > 0 ? (
                        <TrendingUp className="h-3 w-3" />
                      ) : (
                        <TrendingDown className="h-3 w-3" />
                      )}
                      {change > 0 ? '+' : ''}{change}%
                    </span>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
