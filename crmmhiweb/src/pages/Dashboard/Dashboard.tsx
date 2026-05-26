import { useEffect } from 'react'
import { PageHeader } from '@/components/shared/PageHeader'
import { useDashboardStore } from '@/store/useDashboardStore'
import { useAuthStore } from '@/store/useAuthStore'
import { OrgBanner } from './components/OrgBanner'
import { KpiCards } from './components/KpiCards'
import { QuickActions } from './components/QuickActions'
import { StaleDeals } from './components/StaleDeals'
import { AdminLanding } from './components/AdminLanding'
// Tasks temporarily hidden — restore by un-commenting the import + render below.
// import { TodaysTasks } from './components/TodaysTasks'

const ADMIN_LANDING_ROLES = new Set(['Admin', 'CoAdmin', 'Supervisor'])

export function Dashboard() {
  const user = useAuthStore((s) => s.user)
  const { summary, isLoading, fetchSummary } = useDashboardStore()

  const showAdminLanding = !!user?.role && ADMIN_LANDING_ROLES.has(user.role)

  useEffect(() => {
    if (showAdminLanding) return
    void fetchSummary()
  }, [fetchSummary, showAdminLanding])

  return (
    <div className="space-y-6 max-w-7xl">
      <PageHeader
        title={`Welcome back, ${user?.firstName ?? 'there'}`}
        description={user?.organizationName ?? 'Your CRM dashboard'}
      />

      <OrgBanner />

      {showAdminLanding ? (
        <AdminLanding />
      ) : (
        <>
          <KpiCards summary={summary} isLoading={isLoading} />
          <QuickActions />
          <StaleDeals />
          {/* <TodaysTasks /> */}
        </>
      )}
    </div>
  )
}
