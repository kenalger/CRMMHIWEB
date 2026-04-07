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

import { Dashboard } from '@/pages/Dashboard/Dashboard'
import { Contacts } from '@/pages/Contacts/Contacts'
import { Opportunities } from '@/pages/Opportunities/Opportunities'
import { Tasks } from '@/pages/Tasks/Tasks'
import { TaskDetail } from '@/pages/Tasks/TaskDetail'
import { TaskForm } from '@/pages/Tasks/TaskForm'
import { Itineraries } from '@/pages/Itineraries/Itineraries'
import { Insights } from '@/pages/Insights/Insights'
import { Members } from '@/pages/Members/Members'
import { Admin } from '@/pages/Admin/Admin'
import { SalesStages } from '@/pages/SalesStages/SalesStages'
import { Sources } from '@/pages/Sources/Sources'
import { Settings } from '@/pages/Settings/Settings'
import { ChangePassword } from '@/pages/ChangePassword/ChangePassword'
import { ClaudeInsights } from '@/pages/ClaudeInsights/ClaudeInsights'
import { Onboarding } from '@/pages/Onboarding/Onboarding'

export const router = createBrowserRouter([
  // Auth routes
  {
    element: <AuthLayout />,
    children: [
      { path: '/login', element: <Login /> },
      { path: '/register', element: <Register /> },
      { path: '/forgot-password', element: <ForgotPassword /> },
      { path: '/reset-password', element: <ResetPassword /> },
      { path: '/onboarding', element: <Onboarding /> },
      { path: '/create-org', element: <CreateOrg /> },
      { path: '/join-org', element: <JoinOrg /> },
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
          { path: '/itineraries', element: <Itineraries /> },
          { path: '/insights', element: <Insights /> },
          { path: '/members', element: <Members /> },
          { path: '/admin', element: <Admin /> },
          { path: '/sales-stages', element: <SalesStages /> },
          { path: '/sources', element: <Sources /> },
          { path: '/settings', element: <Settings /> },
          { path: '/change-password', element: <ChangePassword /> },
          { path: '/claude-insights', element: <ClaudeInsights /> },
          { path: '/', element: <Navigate to="/dashboard" replace /> },
          { path: '*', element: <Navigate to="/dashboard" replace /> },
        ],
      },
    ],
  },
])
