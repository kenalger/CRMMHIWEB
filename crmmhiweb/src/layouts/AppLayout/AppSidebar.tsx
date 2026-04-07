import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  TrendingUp,
  CheckSquare,
  Map,
  BarChart2,
  Sparkles,
  Shield,
  UserCog,
  Layers,
  Tag,
  Settings2,
} from 'lucide-react'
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
} from '@/components/ui/sidebar'
import { useAuthStore } from '@/store/useAuthStore'
import { ROUTES } from '@/router/routes'
import { cn } from '@/lib/utils'

const mainNav = [
  { label: 'Dashboard', href: ROUTES.DASHBOARD, icon: LayoutDashboard },
  { label: 'Contacts', href: ROUTES.CONTACTS, icon: Users },
  { label: 'Opportunities', href: ROUTES.OPPORTUNITIES, icon: TrendingUp },
  { label: 'Tasks', href: ROUTES.TASKS, icon: CheckSquare },
  { label: 'Itineraries', href: ROUTES.ITINERARIES, icon: Map },
  { label: 'Insights', href: ROUTES.INSIGHTS, icon: BarChart2 },
  { label: 'Claude Insights', href: ROUTES.CLAUDE_INSIGHTS, icon: Sparkles },
]

const adminNav = [
  { label: 'Admin', href: ROUTES.ADMIN, icon: Shield },
  { label: 'Members', href: ROUTES.MEMBERS, icon: UserCog },
  { label: 'Sales Stages', href: ROUTES.SALES_STAGES, icon: Layers },
  { label: 'Sources', href: ROUTES.SOURCES, icon: Tag },
]

export function AppSidebar() {
  const user = useAuthStore((s) => s.user)
  const isAdmin = user?.role === 'Admin' || user?.role === 'CoAdmin'

  return (
    <Sidebar collapsible="offcanvas">
      <SidebarHeader className="px-4 py-5">
        <div className="flex items-center gap-3 overflow-hidden">
          <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center text-sidebar-primary-foreground font-bold text-sm">
            M
          </div>
          <div className="overflow-hidden group-data-[collapsible=icon]:hidden">
            <span className="font-bold text-sm text-sidebar-accent-foreground block truncate">
              MHI CRM
            </span>
            <span className="text-xs text-sidebar-foreground/60 block truncate">
              Myvan Holdings Inc.
            </span>
          </div>
        </div>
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
                  <SidebarMenuButton asChild tooltip={label}>
                    <NavLink
                      to={href}
                      className={({ isActive }) =>
                        cn(
                          'transition-colors',
                          isActive
                            ? 'bg-sidebar-primary text-white font-medium'
                            : ''
                        )
                      }
                    >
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
                    <SidebarMenuButton asChild tooltip={label}>
                      <NavLink
                        to={href}
                        className={({ isActive }) =>
                          cn(
                            'transition-colors',
                            isActive
                              ? 'bg-sidebar-primary text-sidebar-primary-foreground font-medium shadow-sm'
                              : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                          )
                        }
                      >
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
            <SidebarMenuButton asChild tooltip="Settings">
              <NavLink
                to={ROUTES.SETTINGS}
                className={({ isActive }) =>
                  cn(
                    'transition-colors',
                    isActive
                      ? 'bg-sidebar-primary text-white font-medium'
                      : ''
                  )
                }
              >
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
