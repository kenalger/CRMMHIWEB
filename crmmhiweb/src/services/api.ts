import axios from 'axios'
import { getPaylaloAccessToken, paylaloAuth } from './paylaloAuth'

const BASE_URL = import.meta.env.VITE_API_BASE_URL as string

export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 30000,
})

// Token resolution priority on each request:
//   1. Paylalo session token (when the user signed in via "Continue with Paylalo")
//   2. Stored CRM token (when the user signed in via the legacy /api/auth/login)
// The .NET API accepts both — see Program.cs dual-issuer config.
function getStoredCrmToken(): string | null {
  const raw = localStorage.getItem('auth-storage')
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as { state?: { token?: string } }
    return parsed?.state?.token ?? null
  } catch {
    return null
  }
}

api.interceptors.request.use((config) => {
  const token = getPaylaloAccessToken() ?? getStoredCrmToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle 401 — clear BOTH session sources and bounce to login. We don't know
// which one was active at request time (it may have been a Paylalo session
// that supabase-js failed to refresh), so wipe both for safety.
api.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      await paylaloAuth.auth.signOut().catch(() => {})
      localStorage.removeItem('auth-storage')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as {
      message?: string
      title?: string
      errors?: Record<string, string[]>
    } | undefined
    if (data?.message) return data.message
    // Handle ASP.NET model validation errors
    if (data?.errors) {
      const firstError = Object.values(data.errors).flat()[0]
      if (firstError) return firstError
    }
    if (data?.title) return data.title
    return error.message ?? 'An error occurred'
  }
  if (error instanceof Error) return error.message
  return 'An error occurred'
}
