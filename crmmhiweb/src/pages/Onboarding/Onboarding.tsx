import { useNavigate } from 'react-router-dom'
import { Building2, Users, LogOut } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/useAuthStore'
import { ROUTES } from '@/router/routes'

export function Onboarding() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-lg space-y-6 text-center">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome{user?.firstName ? `, ${user.firstName}` : ''}!
          </h1>
          <p className="text-muted-foreground mt-1">
            Get started by creating or joining an organization.
          </p>
        </div>

        <div className="grid gap-4">
          <Card
            className="cursor-pointer hover:border-primary transition-colors"
            onClick={() => navigate(ROUTES.CREATE_ORG)}
          >
            <CardHeader className="pb-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2 mx-auto">
                <Building2 className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-lg">Create Organization</CardTitle>
              <CardDescription>Start a new team workspace</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Set up a new organization and invite your team members.
              </p>
            </CardContent>
          </Card>

          <Card
            className="cursor-pointer hover:border-primary transition-colors"
            onClick={() => navigate(ROUTES.JOIN_ORG)}
          >
            <CardHeader className="pb-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2 mx-auto">
                <Users className="h-5 w-5 text-primary" />
              </div>
              <CardTitle className="text-lg">Join Organization</CardTitle>
              <CardDescription>Join an existing team with an invite code</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Enter an invite code to join your team's workspace.
              </p>
            </CardContent>
          </Card>
        </div>

        <Button variant="ghost" onClick={logout} className="text-muted-foreground">
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  )
}
