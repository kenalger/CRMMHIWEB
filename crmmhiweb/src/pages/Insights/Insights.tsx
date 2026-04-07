import { useEffect } from 'react'
import { PageHeader } from '@/components/shared/PageHeader'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useDashboardStore } from '@/store/useDashboardStore'

function formatCurrency(amount: number) {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
}

function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

export function Insights() {
  const { insights, isLoading, fetchInsights } = useDashboardStore()

  useEffect(() => { void fetchInsights() }, [fetchInsights])

  if (isLoading) return <PageLoader />

  if (!insights) return (
    <div className="space-y-4 max-w-7xl">
      <PageHeader title="Insights" description="Business analytics and performance" />
      <p className="text-muted-foreground">No insights data available.</p>
    </div>
  )

  const filteredStatuses = insights.prospectsByStatus.filter((s) => s.status === 'Lost' || s.status === 'Won')
  const filteredRatings = insights.prospectsByRating.filter((r) => r.rating === 'Cold' || r.rating === 'Hot')
  const maxProspectStatus = Math.max(...filteredStatuses.map((s) => s.count), 1)
  const maxProspectRating = Math.max(...filteredRatings.map((r) => r.count), 1)

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHeader title="Insights" description="Business analytics and team performance" />

      {/* Contact Stats */}
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { label: 'Total Contacts', value: insights.totalContacts },
        ].map(({ label, value }) => (
          <Card key={label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{value.toLocaleString()}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Pipeline Overview */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Total Pipeline', value: formatCurrency(insights.totalPipelineValue) },
          { label: 'Won', value: formatCurrency(insights.wonValue) },
          { label: 'Lost', value: formatCurrency(insights.lostValue) },
        ].map(({ label, value }) => (
          <Card key={label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Prospects by Status */}
        <Card>
          <CardHeader><CardTitle className="text-base">Prospects by Status</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {filteredStatuses.map((s) => (
              <div key={s.status}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{s.status}</span>
                  <span className="text-muted-foreground">{s.count}</span>
                </div>
                <Progress value={(s.count / maxProspectStatus) * 100} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Prospects by Rating */}
        <Card>
          <CardHeader><CardTitle className="text-base">Prospects by Rating</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {filteredRatings.map((r) => (
              <div key={r.rating}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{r.rating}</span>
                  <span className="text-muted-foreground">{r.count}</span>
                </div>
                <Progress value={(r.count / maxProspectRating) * 100} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Member Insights */}
      <Card>
        <CardHeader><CardTitle className="text-base">Team Performance</CardTitle></CardHeader>
        <CardContent>
          <div className="divide-y">
            {insights.memberInsights.map((m) => (
              <div key={m.userId} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                <Avatar className="h-9 w-9 flex-shrink-0">
                  <AvatarFallback className="text-sm">{getInitials(m.firstName, m.lastName)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm">{m.firstName} {m.lastName}</p>
                  <p className="text-xs text-muted-foreground capitalize">{m.role}</p>
                </div>
                <div className="grid grid-cols-4 gap-6 text-right">
                  <div className="min-w-[56px]">
                    <p className="font-semibold text-sm">{m.contactsCount}</p>
                    <p className="text-xs text-muted-foreground">Contacts</p>
                  </div>
                  <div className="min-w-[64px]">
                    <p className="font-semibold text-sm">{m.prospectsCount}</p>
                    <p className="text-xs text-muted-foreground">Prospects</p>
                  </div>
                  <div className="min-w-[80px]">
                    <p className="font-semibold text-sm">{formatCurrency(m.pipelineValue)}</p>
                    <p className="text-xs text-muted-foreground">Pipeline</p>
                  </div>
                  <div className="min-w-[56px]">
                    <p className="font-semibold text-sm text-green-600">{formatCurrency(m.wonValue)}</p>
                    <p className="text-xs text-muted-foreground">Won</p>
                  </div>
                </div>
              </div>
            ))}
            {insights.memberInsights.length === 0 && (
              <p className="text-sm text-muted-foreground">No team data available.</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
