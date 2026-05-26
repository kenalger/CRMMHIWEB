export const ROUTES = {
  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // Onboarding
  VERIFY_EMAIL: '/verify-email',
  ONBOARDING: '/onboarding',
  CREATE_ORG: '/create-org',
  JOIN_ORG: '/join-org',
  SELECT_ORG: '/select-organization',
  ADD_ORG: '/add-organization',

  // App
  DASHBOARD: '/dashboard',

  CONTACTS: '/contacts',
  CONTACT_NEW: '/contacts/new',
  CONTACT_DETAIL: (id: string) => `/contacts/${id}`,
  CONTACT_EDIT: (id: string) => `/contacts/${id}/edit`,

  OPPORTUNITIES: '/opportunities',
  OPPORTUNITY_NEW: '/opportunities/new',
  OPPORTUNITY_DETAIL: (id: string) => `/opportunities/${id}`,
  OPPORTUNITY_EDIT: (id: string) => `/opportunities/${id}/edit`,

  TASKS: '/tasks',
  TASK_NEW: '/tasks/new',
  TASK_DETAIL: (id: number) => `/tasks/${id}`,
  TASK_EDIT: (id: number) => `/tasks/${id}/edit`,

  ITINERARIES: '/itineraries',
  ITINERARY_NEW: '/itineraries/new',
  ITINERARY_DETAIL: (id: string) => `/itineraries/${id}`,
  ITINERARY_EDIT: (id: string) => `/itineraries/${id}/edit`,

  INSIGHTS: '/insights',
  KPI_REPORTS: '/kpi-reports',
  KPI_REPORTS_TEAM: '/kpi-reports/team',
  MEMBERS: '/members',
  ADMIN: '/admin',
  MAINTENANCE: '/maintenance',
  /** @deprecated Redirects to /maintenance. Kept for backwards compatibility with bookmarks. */
  SALES_STAGES: '/sales-stages',
  /** @deprecated Redirects to /maintenance. Kept for backwards compatibility with bookmarks. */
  SOURCES: '/sources',
  /** @deprecated Redirects to /maintenance. Kept for backwards compatibility with bookmarks. */
  ACTIVITY_TYPES: '/activity-types',
  WEEKLY_REPORTS: '/weekly-reports',
  CLAUDE_INSIGHTS: '/claude-insights',
  SETTINGS: '/settings',
  CHANGE_PASSWORD: '/change-password',
  LOCATION_HELP: '/location-help',
} as const
