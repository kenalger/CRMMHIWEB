import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { ROUTES } from './routes'

export function ProtectedRoute() {
  const { isAuthenticated, user, needsOrgSelection } = useAuthStore()

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }

  if (!user.isEmailVerified) {
    return <Navigate to={ROUTES.VERIFY_EMAIL} replace />
  }

  if (!user.organizationId) {
    return <Navigate to={ROUTES.ONBOARDING} replace />
  }

  if (needsOrgSelection) {
    return <Navigate to={ROUTES.SELECT_ORG} replace />
  }

  return <Outlet />
}
