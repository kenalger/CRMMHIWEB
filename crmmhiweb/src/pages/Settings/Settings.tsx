import { useNavigate } from 'react-router-dom'
import { KeyRound, Building2, Mail, ShieldCheck, Code2 } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { useAuthStore } from '@/store/useAuthStore'
import { ROUTES } from '@/router/routes'

function getInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

export function Settings() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)

  if (!user) return null

  return (
    <div className="space-y-6 max-w-2xl">
      <PageHeader title="Settings" description="Manage your account and preferences" />

      {/* Profile Card */}
      <Card className="border-border/60 shadow-sm overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent" />
        <CardContent className="pt-0 pb-6">
          <div className="flex items-end gap-4 -mt-10 mb-4">
            <Avatar className="h-20 w-20 ring-4 ring-background shadow-md">
              <AvatarFallback className="text-2xl font-bold bg-primary text-primary-foreground">
                {getInitials(user.firstName, user.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="mb-1">
              <h2 className="text-lg font-bold leading-none">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-sm text-muted-foreground mt-0.5">{user.email}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary" className="gap-1.5">
              <ShieldCheck className="h-3 w-3" />
              {user.role}
            </Badge>
            {user.organizationName && (
              <Badge variant="outline" className="gap-1.5">
                <Building2 className="h-3 w-3" />
                {user.organizationName}
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Account Info */}
      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Account Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <div className="flex items-center gap-3 py-2.5">
            <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
              <Mail className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Email Address</p>
              <p className="text-sm font-medium mt-0.5 truncate">{user.email}</p>
            </div>
          </div>
          <Separator />
          <div className="flex items-center gap-3 py-2.5">
            <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Organization</p>
              <p className="text-sm font-medium mt-0.5">{user.organizationName ?? '—'}</p>
            </div>
          </div>
          <Separator />
          <div className="flex items-center gap-3 py-2.5">
            <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">Role</p>
              <p className="text-sm font-medium mt-0.5">{user.role}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Developers */}
      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Code2 className="h-4 w-4 text-primary" />
            Contact Developers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              {
                name: 'MHI Developer',
                email: 'kadimaymay.mhi@gmail.com',
                role: 'Lead Developer',
                initials: 'MHI',
              },
            ].map((dev) => (
              <a
                key={dev.email}
                href={`mailto:${dev.email}`}
                className="flex items-center gap-3 rounded-lg border p-3 hover:bg-accent transition-colors"
              >
                <Avatar className="h-10 w-10 shrink-0">
                  <AvatarFallback className="text-sm font-bold bg-primary text-primary-foreground">
                    {dev.initials}
                  </AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold truncate">{dev.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{dev.email}</p>
                  <p className="text-xs text-primary font-medium mt-0.5">{dev.role}</p>
                </div>
                <Mail className="h-4 w-4 shrink-0 text-muted-foreground" />
              </a>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Security</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
                <KeyRound className="h-4 w-4 text-muted-foreground" />
              </div>
              <div>
                <p className="text-sm font-medium">Password</p>
                <p className="text-xs text-muted-foreground mt-0.5">Update your account password</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => navigate(ROUTES.CHANGE_PASSWORD)} className="flex-shrink-0">
              Change Password
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
