import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/useAuthStore'
import { ROUTES } from './routes'

/**
 * Guards onboarding / org create / org join routes:
 * - Unauthenticated → login
 * - Authenticated but email unverified → verify-email
 * - Otherwise → render child route
 */
export function VerifiedAuthGate() {
  const { isAuthenticated, user } = useAuthStore()

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }

  if (!user.isEmailVerified) {
    return <Navigate to={ROUTES.VERIFY_EMAIL} replace />
  }

  return <Outlet />
}
