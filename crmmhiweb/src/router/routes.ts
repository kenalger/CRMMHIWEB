export const ROUTES = {
  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',

  // Onboarding
  ONBOARDING: '/onboarding',
  CREATE_ORG: '/create-org',
  JOIN_ORG: '/join-org',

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
  MEMBERS: '/members',
  ADMIN: '/admin',
  SALES_STAGES: '/sales-stages',
  SOURCES: '/sources',
  CLAUDE_INSIGHTS: '/claude-insights',
  SETTINGS: '/settings',
  CHANGE_PASSWORD: '/change-password',
} as const
