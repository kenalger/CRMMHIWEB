import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { AppLayout } from '@/layouts/AppLayout/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout/AuthLayout'

import { Login } from '@/pages/Login/Login'
import { Register } from '@/pages/Register/Register'
import { ForgotPassword } from '@/pages/ForgotPassword/ForgotPassword'
import { ResetPassword } from '@/pages/ResetPassword/ResetPassword'
import { CreateOrg } from '@/pages/CreateOrg/CreateOrg'
import { JoinOrg } from '@/pages/JoinOrg/JoinOrg'
import { SelectOrganization } from '@/pages/SelectOrganization/SelectOrganization'
import { AddOrganization } from '@/pages/AddOrganization/AddOrganization'

import { Dashboard } from '@/pages/Dashboard/Dashboard'
import { Contacts } from '@/pages/Contacts/Contacts'
import { Opportunities } from '@/pages/Opportunities/Opportunities'
import { Tasks } from '@/pages/Tasks/Tasks'
import { TaskDetail } from '@/pages/Tasks/TaskDetail'
import { TaskForm } from '@/pages/Tasks/TaskForm'
import { Insights } from '@/pages/Insights/Insights'
import { KpiReports } from '@/pages/KpiReports/KpiReports'
import { KpiReportsTeam } from '@/pages/KpiReports/KpiReportsTeam'
import { Members } from '@/pages/Members/Members'
import { Admin } from '@/pages/Admin/Admin'
import { Maintenance } from '@/pages/Maintenance/Maintenance'
import { WeeklyReports } from '@/pages/WeeklyReports/WeeklyReports'
import { Settings } from '@/pages/Settings/Settings'
import { ChangePassword } from '@/pages/ChangePassword/ChangePassword'
import { LocationHelp } from '@/pages/LocationHelp/LocationHelp'
import { Onboarding } from '@/pages/Onboarding/Onboarding'
import { VerifyEmail } from '@/pages/VerifyEmail/VerifyEmail'
import { VerifiedAuthGate } from './VerifiedAuthGate'

export const router = createBrowserRouter([
  // Auth routes
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
      { path: '/forgot-password', element: <ForgotPassword /> },
      { path: '/reset-password', element: <ResetPassword /> },
      { path: '/verify-email', element: <VerifyEmail /> },
      {
        element: <VerifiedAuthGate />,
        children: [
          { path: '/onboarding', element: <Onboarding /> },
          { path: '/create-org', element: <CreateOrg /> },
          { path: '/join-org', element: <JoinOrg /> },
          { path: '/select-organization', element: <SelectOrganization /> },
          { path: '/add-organization', element: <AddOrganization /> },
        ],
      },
    ],
  },
  // Protected app routes
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: '/dashboard', element: <Dashboard /> },
          { path: '/contacts', element: <Contacts /> },
          { path: '/opportunities', element: <Opportunities /> },
          { path: '/tasks', element: <Tasks /> },
          { path: '/tasks/new', element: <TaskForm /> },
          { path: '/tasks/:id', element: <TaskDetail /> },
          { path: '/tasks/:id/edit', element: <TaskForm /> },
          { path: '/insights', element: <Insights /> },
          { path: '/kpi-reports', element: <KpiReports /> },
          { path: '/kpi-reports/team', element: <KpiReportsTeam /> },
          { path: '/members', element: <Members /> },
          { path: '/admin', element: <Admin /> },
          { path: '/maintenance', element: <Maintenance /> },
          { path: '/sales-stages', element: <Navigate to="/maintenance" replace /> },
          { path: '/sources', element: <Navigate to="/maintenance" replace /> },
          { path: '/activity-types', element: <Navigate to="/maintenance" replace /> },
          { path: '/weekly-reports', element: <WeeklyReports /> },
          { path: '/settings', element: <Settings /> },
          { path: '/change-password', element: <ChangePassword /> },
          { path: '/location-help', element: <LocationHelp /> },
          { path: '/', element: <Navigate to="/dashboard" replace /> },
          { path: '*', element: <Navigate to="/dashboard" replace /> },
        ],
      },
    ],
  },
])
