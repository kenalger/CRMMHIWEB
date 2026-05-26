import { useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  BarChart2,
  Target,
  Shield,
  Settings2,
  Building2,
  ChevronsUpDown,
  Check,
  Plus,
  Loader2,
  FileBarChart,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarHeader,
  useSidebar,
} from '@/components/ui/sidebar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useAuthStore } from '@/store/useAuthStore'
import { getErrorMessage } from '@/services/api'
import { ROUTES } from '@/router/routes'

const mainNav = [
  { label: 'Dashboard', href: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'Contacts', href: ROUTES.CONTACTS, icon: Users },
  { label: 'Deals', href: ROUTES.OPPORTUNITIES, icon: TrendingUp },
  // Tasks temporarily hidden — restore by re-adding this entry:
  // { label: 'Tasks', href: ROUTES.TASKS, icon: CheckSquare },
  { label: 'Insights', href: ROUTES.INSIGHTS, icon: BarChart2 },
  { label: 'KPI Reports', href: ROUTES.KPI_REPORTS, icon: Target },
]

const adminNav = [
  { label: 'Admin', href: ROUTES.ADMIN, icon: Shield },
  { label: 'Maintenance', href: ROUTES.MAINTENANCE, icon: Settings2 },
  { label: 'Team KPI Reports', href: ROUTES.KPI_REPORTS_TEAM, icon: Target },
  { label: 'Weekly Reports', href: ROUTES.WEEKLY_REPORTS, icon: FileBarChart },
]

// Close the sidebar after navigation on mobile/tablet viewports (≤ 1024px)
const NARROW_VIEWPORT_MAX = 1024

export function AppSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = useAuthStore((s) => s.user)
  const organizations = useAuthStore((s) => s.organizations)
  const selectOrganization = useAuthStore((s) => s.selectOrganization)
  const isAdmin = user?.role === 'Admin' || user?.role === 'CoAdmin' || user?.role === 'Supervisor'
  const [switchingId, setSwitchingId] = useState<number | null>(null)
  const { isMobile, setOpenMobile, setOpen } = useSidebar()

  const allNavHrefs = [
    ...mainNav.map((n) => n.href),
    ...adminNav.map((n) => n.href),
    ROUTES.SETTINGS,
  ]

  const isRouteActive = (href: string) => {
    const path = location.pathname
    const matches = allNavHrefs.filter((h) => path === h || path.startsWith(h + '/'))
    if (matches.length === 0) return false
    const longest = matches.reduce((a, b) => (b.length > a.length ? b : a))
    return href === longest
  }

  const closeIfNarrow = () => {
    if (isMobile) {
      setOpenMobile(false)
      return
    }
    if (typeof window !== 'undefined' && window.innerWidth <= NARROW_VIEWPORT_MAX) {
      setOpen(false)
    }
  }

  const currentOrg = organizations.find((o) => o.id === user?.organizationId)
  const hasMultipleOrgs = organizations.length > 1

  const handleSwitchOrg = async (orgId: number) => {
    if (orgId === user?.organizationId) return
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

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader className="h-16 justify-center px-4 border-b">
        {hasMultipleOrgs ? (
          <DropdownMenu>
            <DropdownMenuTrigger className="w-full flex items-center gap-3 overflow-hidden rounded-lg hover:bg-sidebar-accent p-1 -m-1 transition-colors">
              <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold text-sm">
                {currentOrg?.name?.charAt(0)?.toUpperCase() ?? 'M'}
              </div>
              <div className="overflow-hidden group-data-[collapsible=icon]:hidden flex-1 text-left">
                <span className="font-bold text-sm text-sidebar-accent-foreground block truncate">
                  {currentOrg?.name ?? 'MHI CRM'}
                </span>
                <span className="text-xs text-sidebar-foreground/60 block truncate">
                  {currentOrg?.role ?? ''}
                </span>
              </div>
              <ChevronsUpDown className="h-4 w-4 text-sidebar-foreground/40 flex-shrink-0 group-data-[collapsible=icon]:hidden" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-64">
              {organizations.map((org) => {
                const isActive = org.id === user?.organizationId
                const isSwitching = switchingId === org.id
                return (
                  <DropdownMenuItem
                    key={org.id}
                    onClick={() => handleSwitchOrg(org.id)}
                    disabled={switchingId !== null}
                    className="flex items-center gap-3 py-2"
                  >
                    <div className="w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Building2 className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-sm font-medium block truncate">{org.name}</span>
                      <span className="text-xs text-muted-foreground">{org.role}</span>
                    </div>
                    {isSwitching ? (
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground flex-shrink-0" />
                    ) : isActive ? (
                      <Check className="h-4 w-4 text-primary flex-shrink-0" />
                    ) : null}
                  </DropdownMenuItem>
                )
              })}
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => navigate(ROUTES.ADD_ORG)} className="gap-2">
                <Plus className="h-4 w-4" />
                Join or Create Organization
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold text-sm">
              {currentOrg?.name?.charAt(0)?.toUpperCase() ?? 'M'}
            </div>
            <div className="overflow-hidden group-data-[collapsible=icon]:hidden">
              <span className="font-bold text-sm text-sidebar-accent-foreground block truncate">
                {currentOrg?.name ?? 'MHI CRM'}
              </span>
              <span className="text-xs text-sidebar-foreground/60 block truncate">
                {currentOrg?.role ?? 'Myvan Holdings Inc.'}
              </span>
            </div>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs font-semibold uppercase tracking-wider px-2 mb-1">
            Main
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainNav.map(({ label, href, icon: Icon }) => (
                <SidebarMenuItem key={href}>
                  <SidebarMenuButton asChild tooltip={label} isActive={isRouteActive(href)}>
                    <NavLink to={href} onClick={closeIfNarrow} className="transition-colors">
                      <Icon className="h-4 w-4" />
                      <span>{label}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-sidebar-foreground/50 text-xs font-semibold uppercase tracking-wider px-2 mb-1">
              Admin
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminNav.map(({ label, href, icon: Icon }) => (
                  <SidebarMenuItem key={href}>
                    <SidebarMenuButton asChild tooltip={label} isActive={isRouteActive(href)}>
                      <NavLink to={href} onClick={closeIfNarrow} className="transition-colors">
                        <Icon className="h-4 w-4" />
                        <span>{label}</span>
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="pb-4">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Settings" isActive={isRouteActive(ROUTES.SETTINGS)}>
              <NavLink to={ROUTES.SETTINGS} onClick={closeIfNarrow} className="transition-colors">
                <Settings2 className="h-4 w-4" />
                <span>Settings</span>
              </NavLink>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  )
}
