import { useEffect } from 'react'
import { PageHeader } from '@/components/shared/PageHeader'
import { useDashboardStore } from '@/store/useDashboardStore'
import { useAuthStore } from '@/store/useAuthStore'
import { OrgBanner } from './components/OrgBanner'
import { KpiCards } from './components/KpiCards'
import { QuickActions } from './components/QuickActions'
import { TodaysTasks } from './components/TodaysTasks'

export function Dashboard() {
  const user = useAuthStore((s) => s.user)
  const { summary, isLoading, fetchSummary } = useDashboardStore()

  useEffect(() => {
    void fetchSummary()
  }, [fetchSummary])

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHeader
        title={`Welcome back, ${user?.firstName ?? 'there'}`}
        description={user?.organizationName ?? 'Your CRM dashboard'}
      />

      <OrgBanner />

      <KpiCards summary={summary} isLoading={isLoading} />

      <QuickActions />

      <TodaysTasks />
    </div>
  )
}
