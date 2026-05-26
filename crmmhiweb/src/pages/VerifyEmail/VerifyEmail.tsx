import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Mail, LogOut, RefreshCw, Send } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useAuthStore } from '@/store/useAuthStore'
import { ROUTES } from '@/router/routes'

export function VerifyEmail() {
  const user = useAuthStore((s) => s.user)
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated)
  const logout = useAuthStore((s) => s.logout)
  const refreshUser = useAuthStore((s) => s.refreshUser)
  const resendVerificationEmail = useAuthStore((s) => s.resendVerificationEmail)

  const [refreshing, setRefreshing] = useState(false)
  const [resending, setResending] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [messageKind, setMessageKind] = useState<'info' | 'error'>('info')

  // Kick off a silent refresh on mount — if they came straight from clicking
  // the link, we'll pick up the verified flag without any user interaction.
  useEffect(() => {
    void refreshUser()
  }, [refreshUser])

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.LOGIN} replace />
  }

  if (user.isEmailVerified) {
    return <Navigate to={ROUTES.ONBOARDING} replace />
  }

  const handleRefresh = async () => {
    setRefreshing(true)
    setMessage(null)
    const updated = await refreshUser()
    setRefreshing(false)
    if (updated && !updated.isEmailVerified) {
      setMessageKind('error')
      setMessage('Email is still unverified. Please click the link in your inbox.')
    }
  }

  const handleResend = async () => {
    if (!user?.email) return
    setResending(true)
    setMessage(null)
    try {
      await resendVerificationEmail(user.email)
      setMessageKind('info')
      setMessage('Verification email sent. Check your inbox.')
    } catch {
      setMessageKind('error')
      setMessage('Could not send verification email. Try again in a moment.')
    } finally {
      setResending(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <Card>
          <CardHeader className="text-center pb-4">
            <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
              <Mail className="h-7 w-7 text-primary" />
            </div>
            <CardTitle className="text-xl">Verify your email</CardTitle>
            <CardDescription>
              We sent a verification link to
              <br />
              <span className="font-medium text-foreground">
                {user?.email ?? 'your inbox'}
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              Click the link in that email to activate your account. Once you&apos;ve
              verified, click <span className="font-medium">I&apos;ve verified</span>{' '}
              below to continue. You need a verified email before you can create or
              join an organization.
            </p>

            {message && (
              <Alert variant={messageKind === 'error' ? 'destructive' : 'default'}>
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}

            <Button
              className="w-full"
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? 'Checking…' : "I've verified — refresh"}
            </Button>

            <Button
              variant="outline"
              className="w-full"
              onClick={handleResend}
              disabled={resending}
            >
              <Send className="h-4 w-4 mr-2" />
              {resending ? 'Sending…' : 'Resend verification email'}
            </Button>
          </CardContent>
        </Card>

        <div className="text-center">
          <Button variant="ghost" onClick={logout} className="text-muted-foreground">
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  )
}
