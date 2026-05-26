import { Outlet } from 'react-router-dom'
import { SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from './AppSidebar'
import { AppHeader } from './AppHeader'
import { Toaster } from '@/components/ui/sonner'
import { useFcmNotifications } from '@/hooks/useFcmNotifications'

export function AppLayout() {
  useFcmNotifications()
  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="flex flex-col flex-1 min-h-screen overflow-hidden bg-muted/30">
        <AppHeader />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <Toaster richColors closeButton position="bottom-right" />
    </SidebarProvider>
  )
}
