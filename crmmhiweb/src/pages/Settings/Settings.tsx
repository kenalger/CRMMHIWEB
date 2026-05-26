import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import {
  KeyRound,
  Building2,
  Mail,
  ShieldCheck,
  Code2,
  Users,
  ChevronRight,
  Plus,
  Check,
  Loader2,
  Palette,
  LogOut,
  MapPin,
  User as UserIcon,
  Bell,
  Lock as LockIcon,
  Briefcase,
  Settings2,
  FileBarChart,
  CalendarClock,
  Info,
  ShieldAlert,
  Download,
  Trash2,
  Smartphone,
} from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/PageHeader'
import { ThemeSwitcher } from '@/components/shared/ThemeSwitcher'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { LocationHelpModal } from '@/components/shared/LocationHelp'
import { useAuthStore } from '@/store/useAuthStore'
import { useOrganizationStore } from '@/store/useOrganizationStore'
import { resetOrgStores } from '@/store/resetOrgStores'
import { getErrorMessage } from '@/services/api'
import { ROUTES } from '@/router/routes'
import type { MemberResponse } from '@/types/organization.types'

type SectionKey =
  | 'profile'
  | 'account'
  | 'organizations'
  | 'notifications'
  | 'appearance'
  | 'workspace'
  | 'privacy'
  | 'about'

const SECTIONS: {
  key: SectionKey
  label: string
  icon: React.ComponentType<{ className?: string }>
  description: string
  adminOnly?: boolean
}[] = [
  { key: 'profile',       label: 'Profile',         icon: UserIcon,      description: 'Your personal details and how others see you' },
  { key: 'account',       label: 'Account',         icon: ShieldCheck,   description: 'Password and active sessions' },
  { key: 'organizations', label: 'Organizations',   icon: Building2,     description: 'Switch, join, or leave organizations' },
  { key: 'notifications', label: 'Notifications',   icon: Bell,          description: 'Push and email preferences' },
  { key: 'appearance',    label: 'Appearance',      icon: Palette,       description: 'Theme and color palette' },
  { key: 'workspace',     label: 'Workspace',       icon: Briefcase,     description: 'Organization-wide configuration', adminOnly: true },
  { key: 'privacy',       label: 'Privacy & Data',  icon: ShieldAlert,   description: 'Export your data, account deletion' },
  { key: 'about',         label: 'About',           icon: Info,          description: 'Contact, help, version' },
]

export function Settings() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const organizations = useAuthStore((s) => s.organizations)
  const selectOrganization = useAuthStore((s) => s.selectOrganization)
  const leaveOrganization = useOrganizationStore((s) => s.leaveOrganization)

  const [active, setActive] = useState<SectionKey>('profile')
  const [switchingId, setSwitchingId] = useState<number | null>(null)
  const [leaveDialogOpen, setLeaveDialogOpen] = useState(false)
  const [isLeaving, setIsLeaving] = useState(false)
  const [leavePassword, setLeavePassword] = useState('')
  const [leaveError, setLeaveError] = useState<string | null>(null)
  const [locationHelpOpen, setLocationHelpOpen] = useState(false)

  const isAdmin = user?.role === 'Admin' || user?.role === 'CoAdmin' || user?.role === 'Supervisor'

  const visibleSections = useMemo(
    () => SECTIONS.filter((s) => !s.adminOnly || isAdmin),
    [isAdmin],
  )

  if (!user) return null

  const currentOrg = organizations.find((o) => o.id === user.organizationId)

  const handleSwitchOrg = async (orgId: number) => {
    if (orgId === user.organizationId) return
    setSwitchingId(orgId)
    try {
      await selectOrganization(orgId)
      navigate(ROUTES.DASHBOARD, { replace: true })
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setSwitchingId(null)
    }
  }

  const openLeaveDialog = () => {
    setLeavePassword('')
    setLeaveError(null)
    setLeaveDialogOpen(true)
  }

  const handleLeaveOrg = async () => {
    if (!leavePassword.trim()) {
      setLeaveError('Please enter your password')
      return
    }
    setLeaveError(null)
    setIsLeaving(true)
    try {
      await leaveOrganization(leavePassword)
      const remainingOrgs = organizations.filter((o) => o.id !== user.organizationId)
      useAuthStore.setState({ organizations: remainingOrgs })
      resetOrgStores()
      setLeaveDialogOpen(false)
      if (remainingOrgs.length > 0) {
        await selectOrganization(remainingOrgs[0].id)
        navigate(ROUTES.DASHBOARD, { replace: true })
      } else {
        navigate(ROUTES.ONBOARDING, { replace: true })
      }
      toast.success('You have left the organization')
    } catch (error) {
      setLeaveError(getErrorMessage(error))
    } finally {
      setIsLeaving(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Settings" description="Manage your account, workspace, and preferences" />

      <div className="grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* Sidebar */}
        <nav className="lg:sticky lg:top-4 lg:self-start">
          <ul className="space-y-1">
            {visibleSections.map((s) => {
              const Icon = s.icon
              const isActive = active === s.key
              return (
                <li key={s.key}>
                  <button
                    onClick={() => setActive(s.key)}
                    className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-left transition-colors ${
                      isActive
                        ? 'bg-primary/10 text-primary font-semibold border-l-2 border-primary'
                        : 'text-foreground hover:bg-accent'
                    }`}
                  >
                    <Icon className="h-4 w-4 flex-shrink-0" />
                    <span className="flex-1 truncate">{s.label}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </nav>

        {/* Section pane */}
        <div className="max-w-3xl">
          {active === 'profile' && (
            <ProfileSection user={user} />
          )}

          {active === 'account' && (
            <AccountSection
              onChangePassword={() => navigate(ROUTES.CHANGE_PASSWORD)}
            />
          )}

          {active === 'organizations' && (
            <OrganizationsSection
              userOrgId={user.organizationId}
              organizations={organizations}
              switchingId={switchingId}
              onSwitch={handleSwitchOrg}
              onAdd={() => navigate(ROUTES.ADD_ORG)}
              onLeave={openLeaveDialog}
              currentOrgName={currentOrg?.name}
              isAdmin={isAdmin}
            />
          )}

          {active === 'notifications' && <NotificationsSection />}

          {active === 'appearance' && <AppearanceSection />}

          {active === 'workspace' && isAdmin && (
            <WorkspaceSection navigate={navigate} />
          )}

          {active === 'privacy' && <PrivacySection />}

          {active === 'about' && (
            <AboutSection onOpenLocationHelp={() => setLocationHelpOpen(true)} />
          )}
        </div>
      </div>

      <Dialog open={leaveDialogOpen} onOpenChange={(open) => !isLeaving && setLeaveDialogOpen(open)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Leave Organization</DialogTitle>
            <DialogDescription>
              Enter your password to confirm leaving "{currentOrg?.name ?? 'this organization'}". You will lose access to all data in this organization.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="leave-password">Password</Label>
            <Input
              id="leave-password"
              type="password"
              placeholder="Enter your password"
              value={leavePassword}
              onChange={(e) => {
                setLeavePassword(e.target.value)
                if (leaveError) setLeaveError(null)
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleLeaveOrg()}
              disabled={isLeaving}
              autoFocus
            />
            {leaveError && <p className="text-sm text-destructive">{leaveError}</p>}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLeaveDialogOpen(false)} disabled={isLeaving}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleLeaveOrg} disabled={isLeaving}>
              {isLeaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Leave
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <LocationHelpModal open={locationHelpOpen} onOpenChange={setLocationHelpOpen} />
    </div>
  )
}

// ───────────────────────────────────────────────────────────────────
// Sections
// ───────────────────────────────────────────────────────────────────

function SectionHeader({
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <div className="mb-4 border-l-2 border-primary pl-3">
      <h2 className="text-lg font-bold leading-tight">{title}</h2>
      {description && (
        <p className="text-sm text-muted-foreground mt-0.5">{description}</p>
      )}
    </div>
  )
}

function ProfileSection({
  user,
}: {
  user: { firstName: string; lastName: string; email: string; role: string; organizationName?: string | null }
}) {
  return (
    <div className="space-y-6">
      <SectionHeader title="Profile" description="Your personal details and how others see you" />

      <Card className="border-border/60 shadow-sm overflow-hidden">
        <div className="h-20 bg-gradient-to-r from-primary/10 via-primary/5 to-transparent" />
        <CardContent className="pt-0 pb-6">
          <div className="mb-4 -mt-2">
            <h3 className="text-lg font-bold leading-none">
              {user.firstName} {user.lastName}
            </h3>
            <p className="text-sm text-muted-foreground mt-0.5">{user.email}</p>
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

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Account Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          <SettingRow
            icon={<Mail className="h-4 w-4 text-muted-foreground" />}
            label="Email Address"
            value={user.email}
          />
          <Separator />
          <SettingRow
            icon={<Building2 className="h-4 w-4 text-muted-foreground" />}
            label="Organization"
            value={user.organizationName ?? '—'}
          />
          <Separator />
          <SettingRow
            icon={<ShieldCheck className="h-4 w-4 text-muted-foreground" />}
            label="Role"
            value={user.role}
          />
        </CardContent>
      </Card>

      <ComingSoonCard
        title="Profile editing"
        description="Edit your name, avatar, phone, and job title. Lands in Phase 2."
      />
    </div>
  )
}

function AccountSection({
  onChangePassword,
}: {
  onChangePassword: () => void
}) {
  return (
    <div className="space-y-6">
      <SectionHeader title="Account" description="Password and active sessions" />

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Security</CardTitle>
        </CardHeader>
        <CardContent>
          <ActionRow
            icon={<KeyRound className="h-4 w-4 text-muted-foreground" />}
            title="Password"
            subtitle="Update your account password"
            action={<Button variant="outline" size="sm" onClick={onChangePassword}>Change Password</Button>}
          />
        </CardContent>
      </Card>

      <ComingSoonCard
        title="Active sessions & devices"
        description="See where you’re signed in and revoke access. Arrives with the Paylalo Auth migration (Phase 4)."
        icon={<Smartphone className="h-4 w-4 text-primary" />}
      />
    </div>
  )
}

function OrganizationsSection({
  userOrgId,
  organizations,
  switchingId,
  onSwitch,
  onAdd,
  onLeave,
  currentOrgName,
  isAdmin,
}: {
  userOrgId: number
  organizations: { id: number; name: string; role: string; memberCount: number }[]
  switchingId: number | null
  onSwitch: (id: number) => void
  onAdd: () => void
  onLeave: () => void
  currentOrgName?: string
  isAdmin: boolean
}) {
  return (
    <div className="space-y-6">
      <SectionHeader title="Organizations" description="Switch, join, or leave organizations" />

      {organizations.length > 0 ? (
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Your Organizations</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {organizations.map((org) => {
              const isActive = org.id === userOrgId
              const isSwitching = switchingId === org.id
              return (
                <button
                  key={org.id}
                  onClick={() => onSwitch(org.id)}
                  disabled={isActive || switchingId !== null}
                  className={`w-full flex items-center gap-3 rounded-lg border p-3 text-left transition-colors ${
                    isActive ? 'border-primary bg-primary/5' : 'hover:bg-accent cursor-pointer'
                  } ${switchingId !== null && !isActive ? 'opacity-60' : ''}`}
                >
                  <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <Building2 className="h-4 w-4 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">{org.name}</span>
                      {isActive && <Badge variant="secondary" className="text-xs">Current</Badge>}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Badge variant="outline" className="text-xs">{org.role}</Badge>
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {org.memberCount} {org.memberCount === 1 ? 'member' : 'members'}
                      </span>
                    </div>
                  </div>
                  {isSwitching ? (
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground flex-shrink-0" />
                  ) : isActive ? (
                    <Check className="h-4 w-4 text-primary flex-shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  )}
                </button>
              )
            })}
            <Button variant="outline" size="sm" onClick={onAdd} className="w-full gap-2 mt-2">
              <Plus className="h-4 w-4" />
              Join or Create Another Organization
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-border/60 shadow-sm">
          <CardContent className="py-6 text-center">
            <p className="text-sm text-muted-foreground mb-3">You're not part of any organization yet.</p>
            <Button onClick={onAdd}>
              <Plus className="h-4 w-4 mr-2" />
              Join or Create Organization
            </Button>
          </CardContent>
        </Card>
      )}

      {currentOrgName && <TeamMembersCard isAdmin={isAdmin} />}

      {currentOrgName && (
        <Card className="border-destructive/30 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-base text-destructive">Danger Zone</CardTitle>
          </CardHeader>
          <CardContent>
            <ActionRow
              icon={<LogOut className="h-4 w-4 text-destructive" />}
              title={`Leave ${currentOrgName}`}
              subtitle="You will lose access to all data in this organization."
              action={
                <Button variant="outline" size="sm" onClick={onLeave} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                  Leave
                </Button>
              }
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}

function getMemberInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
}

function TeamMembersCard({ isAdmin }: { isAdmin: boolean }) {
  const members = useOrganizationStore((s) => s.members)
  const isLoading = useOrganizationStore((s) => s.isLoading)
  const fetchMembers = useOrganizationStore((s) => s.fetchMembers)
  const updateMemberRole = useOrganizationStore((s) => s.updateMemberRole)
  const removeMember = useOrganizationStore((s) => s.removeMember)

  const [removeTarget, setRemoveTarget] = useState<MemberResponse | null>(null)

  useEffect(() => {
    void fetchMembers()
  }, [fetchMembers])

  const handleRoleChange = async (
    member: MemberResponse,
    role: 'CoAdmin' | 'Member' | 'Supervisor',
  ) => {
    try {
      await updateMemberRole(member.id, role)
      toast.success('Role updated')
    } catch {
      toast.error('Failed to update role')
    }
  }

  const handleRemove = async () => {
    if (!removeTarget) return
    try {
      await removeMember(removeTarget.id)
      toast.success('Member removed')
    } catch {
      toast.error('Failed to remove member')
    } finally {
      setRemoveTarget(null)
    }
  }

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          Team Members
        </CardTitle>
        <p className="text-xs text-muted-foreground">
          Manage your organization members
        </p>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading && members.length === 0 ? (
          <p className="px-6 py-4 text-sm text-muted-foreground">Loading...</p>
        ) : members.length === 0 ? (
          <p className="px-6 py-4 text-sm text-muted-foreground">No members yet.</p>
        ) : (
          <div className="divide-y">
            {members.map((member) => {
              const canManage = isAdmin && member.role !== 'Admin'
              return (
                <div key={member.id} className="flex items-center gap-4 px-6 py-3">
                  <Avatar className="h-9 w-9 flex-shrink-0">
                    <AvatarFallback className="text-sm">
                      {getMemberInitials(member.firstName, member.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm truncate">
                      {member.firstName} {member.lastName}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">{member.email}</p>
                    <p className="text-xs text-muted-foreground">
                      Joined {format(new Date(member.joinedAt), 'MMM d, yyyy')}
                    </p>
                  </div>
                  {canManage ? (
                    <Select
                      value={member.role}
                      onValueChange={(role) =>
                        handleRoleChange(member, role as 'CoAdmin' | 'Member' | 'Supervisor')
                      }
                    >
                      <SelectTrigger className="w-32 h-8 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="CoAdmin">CoAdmin</SelectItem>
                        <SelectItem value="Supervisor">Supervisor</SelectItem>
                        <SelectItem value="Member">Member</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <Badge variant="outline" className="text-xs">
                      {member.role}
                    </Badge>
                  )}
                  {canManage && (
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-destructive"
                      onClick={() => setRemoveTarget(member)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
      <ConfirmDialog
        open={removeTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRemoveTarget(null)
        }}
        title="Remove Member"
        description={`Remove ${removeTarget?.firstName} ${removeTarget?.lastName} from the organization?`}
        confirmLabel="Remove"
        onConfirm={handleRemove}
      />
    </Card>
  )
}

function NotificationsSection() {
  return (
    <div className="space-y-6">
      <SectionHeader title="Notifications" description="Push and email preferences" />
      <ComingSoonCard
        title="Notification preferences"
        description="Per-category toggles for push and email (deal assignments, mentions, stale-deal reminders, KPI nudges, weekly digest). Lands in Phase 3."
        icon={<Bell className="h-4 w-4 text-primary" />}
      />
    </div>
  )
}

function AppearanceSection() {
  return (
    <div className="space-y-6">
      <SectionHeader title="Appearance" description="Theme and color palette" />
      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <Palette className="h-4 w-4 text-primary" />
            Color Theme
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Choose a color theme. Each option uses a carefully paired 2-tone palette designed for
            readability and visual harmony.
          </p>
        </CardHeader>
        <CardContent>
          <ThemeSwitcher />
        </CardContent>
      </Card>
    </div>
  )
}

function WorkspaceSection({
  navigate,
}: {
  navigate: (path: string) => void
}) {
  const items: { icon: React.ReactNode; label: string; sub: string; route: string }[] = [
    { icon: <Settings2 className="h-4 w-4 text-primary" />,    label: 'Maintenance',       sub: 'Sales stages, sources, and activity types', route: ROUTES.MAINTENANCE },
    { icon: <Users className="h-4 w-4 text-primary" />,        label: 'Members',           sub: 'View and manage team members',           route: ROUTES.MEMBERS },
    { icon: <FileBarChart className="h-4 w-4 text-primary" />, label: 'Team KPI Reports',  sub: 'Org-wide KPIs and target assignment',    route: ROUTES.KPI_REPORTS_TEAM },
    { icon: <CalendarClock className="h-4 w-4 text-primary" />,label: 'Weekly Reports',    sub: 'Team performance · inactive deals',      route: ROUTES.WEEKLY_REPORTS },
  ]

  return (
    <div className="space-y-6">
      <SectionHeader title="Workspace" description="Organization-wide configuration" />

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Pipeline & People</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1">
          {items.map((it, idx) => (
            <div key={it.label}>
              <button
                onClick={() => navigate(it.route)}
                className="w-full flex items-center gap-3 py-2.5 text-left hover:bg-accent rounded-md px-2 -mx-2 transition-colors"
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  {it.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{it.label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{it.sub}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
              </button>
              {idx < items.length - 1 && <Separator />}
            </div>
          ))}
        </CardContent>
      </Card>

      <ComingSoonCard
        title="Organization profile & policies"
        description="Org name, logo, currency, timezone, prospect auto-reassign threshold, weekly report schedule, business hours. Lands in Phase 2."
        icon={<Briefcase className="h-4 w-4 text-primary" />}
      />
    </div>
  )
}

function PrivacySection() {
  return (
    <div className="space-y-6">
      <SectionHeader title="Privacy & Data" description="Export your data, account deletion" />
      <ComingSoonCard
        title="Data export"
        description="Download a copy of your contacts, deals, and activities. Lands in Phase 4."
        icon={<Download className="h-4 w-4 text-primary" />}
      />
      <ComingSoonCard
        title="Account deletion"
        description="Permanently delete your account with a 30-day grace period. Lands in Phase 4."
        icon={<Trash2 className="h-4 w-4 text-destructive" />}
      />
    </div>
  )
}

function AboutSection({
  onOpenLocationHelp,
}: {
  onOpenLocationHelp: () => void
}) {
  return (
    <div className="space-y-6">
      <SectionHeader title="About" description="Contact, help, version" />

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
              { name: 'MHI Developer', email: 'kadimaymay.mhi@gmail.com', role: 'Lead Developer', initials: 'MHI' },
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

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <MapPin className="h-4 w-4 text-primary" />
            Location Help
          </CardTitle>
          <p className="text-xs text-muted-foreground">
            Having trouble with location? Walk through how to enable it on your browser, laptop, or phone.
          </p>
        </CardHeader>
        <CardContent>
          <ActionRow
            icon={<MapPin className="h-4 w-4 text-muted-foreground" />}
            title="Location not detected?"
            subtitle="Quick step-by-step guide"
            action={<Button variant="outline" size="sm" onClick={onOpenLocationHelp}>Show Steps</Button>}
          />
        </CardContent>
      </Card>

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">Version</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">CRM VANT · Web</p>
        </CardContent>
      </Card>
    </div>
  )
}

// ───────────────────────────────────────────────────────────────────
// Small shared row primitives
// ───────────────────────────────────────────────────────────────────

function SettingRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{label}</p>
        <p className="text-sm font-medium mt-0.5 truncate">{value}</p>
      </div>
    </div>
  )
}

function ActionRow({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: React.ReactNode
  title: string
  subtitle?: string
  action: React.ReactNode
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-medium truncate">{title}</p>
          {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="flex-shrink-0">{action}</div>
    </div>
  )
}

function ComingSoonCard({
  title,
  description,
  icon,
}: {
  title: string
  description: string
  icon?: React.ReactNode
}) {
  return (
    <Card className="border-dashed border-border/60 shadow-none">
      <CardContent className="py-5">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
            {icon ?? <LockIcon className="h-4 w-4 text-muted-foreground" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <p className="text-sm font-semibold">{title}</p>
              <Badge variant="outline" className="text-[10px] uppercase tracking-wide">Coming soon</Badge>
            </div>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
