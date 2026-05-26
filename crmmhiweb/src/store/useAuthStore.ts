import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authService, paylaloAuthService } from '@/services/authService'
import { organizationService } from '@/services/organizationService'
import { getErrorMessage } from '@/services/api'
import { paylaloAuth } from '@/services/paylaloAuth'
import { resetOrgStores } from './resetOrgStores'
import type { UserData } from '@/types/auth.types'
import type { UserOrganization } from '@/types/organization.types'

interface AuthState {
  user: UserData | null
  token: string | null
  organizations: UserOrganization[]
  needsOrgSelection: boolean
  isLoading: boolean
  isAuthenticated: boolean
  error: string | null

  login: (email: string, password: string) => Promise<void>
  loginWithPaylalo: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>
  selectOrganization: (organizationId: number) => Promise<void>
  replaceToken: (token: string, user: UserData) => void
  logout: () => void
  setUser: (user: UserData) => void
  refreshUser: () => Promise<UserData | null>
  resendVerificationEmail: (email: string) => Promise<void>
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
  fetchOrganizations: () => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      organizations: [],
      needsOrgSelection: false,
      isLoading: false,
      isAuthenticated: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          // Legacy CRM-native login. Hits /api/auth/login which mints an
          // HS256 JWT signed by JwtSettings:Key. Existing production users
          // authenticate this way.
          const res = await authService.login({ email, password })
          set({
            user: res.data.user,
            token: res.data.token,
            isAuthenticated: true,
            isLoading: false,
          })

          if (res.data.user.organizationId) {
            try {
              const orgsRes = await organizationService.getMine()
              const orgs = orgsRes.data
              set({
                organizations: orgs,
                needsOrgSelection: orgs.length > 1,
              })
            } catch {
              // Non-critical — settings will fetch later
            }
          }
        } catch (error) {
          set({ error: getErrorMessage(error), isLoading: false })
          throw error
        }
      },

      loginWithPaylalo: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          // Paylalo sign-in. supabase-js stores the session in localStorage
          // under "paylalo-auth" and auto-refreshes the token. The .NET API
          // accepts this token because Program.cs configures dual-issuer
          // JWT validation. ICurrentUser on the server auto-onboards a CRM
          // Users row if the email isn't already linked.
          const res = await paylaloAuthService.login({ email, password })
          set({
            user: res.data.user,
            // We deliberately leave state.token null when the active session
            // is Paylalo-backed — the axios interceptor reads the live token
            // from the supabase client (auto-refresh) rather than from store.
            token: null,
            isAuthenticated: true,
            isLoading: false,
          })

          if (res.data.user.organizationId) {
            try {
              const orgsRes = await organizationService.getMine()
              const orgs = orgsRes.data
              set({
                organizations: orgs,
                needsOrgSelection: orgs.length > 1,
              })
            } catch {
              // Non-critical
            }
          }
        } catch (error) {
          set({ error: getErrorMessage(error), isLoading: false })
          throw error
        }
      },

      register: async (email, password, firstName, lastName) => {
        set({ isLoading: true, error: null })
        try {
          // Legacy CRM-native register. Hits /api/auth/register which
          // creates a Users row with a bcrypt hash and emails a verification
          // link. The user is NOT auto-authenticated — they must click the
          // verification link first.
          await authService.register({ email, password, firstName, lastName })
          set({ isLoading: false })
        } catch (error) {
          set({ error: getErrorMessage(error), isLoading: false })
          throw error
        }
      },

      selectOrganization: async (organizationId) => {
        set({ isLoading: true, error: null })
        try {
          const res = await organizationService.selectOrganization(organizationId)
          resetOrgStores()
          set({
            user: res.data.user,
            token: res.data.token,
            needsOrgSelection: false,
            isLoading: false,
          })

          // Refresh organizations list (member counts may have changed)
          organizationService.getMine()
            .then((orgsRes) => {
              useAuthStore.setState({ organizations: orgsRes.data })
            })
            .catch(() => {})
        } catch (error) {
          set({ error: getErrorMessage(error), isLoading: false })
          throw error
        }
      },

      replaceToken: (token, user) => {
        set({ user, token, needsOrgSelection: false })

        // Refresh organizations list so switcher shows updated orgs
        organizationService.getMine()
          .then((orgsRes) => {
            useAuthStore.setState({ organizations: orgsRes.data })
          })
          .catch(() => {})
      },

      logout: () => {
        // Drop the Paylalo session so the next reload doesn't auto-restore it.
        // Fire-and-forget; the UI redirect doesn't need to wait.
        void paylaloAuth.auth.signOut().catch(() => {})
        set({
          user: null,
          token: null,
          organizations: [],
          needsOrgSelection: false,
          isAuthenticated: false,
          error: null,
        })
      },

      setUser: (user) => {
        set({ user })
      },

      refreshUser: async () => {
        try {
          const res = await authService.me()
          set({ user: res.data })
          return res.data
        } catch {
          return null
        }
      },

      resendVerificationEmail: async (email) => {
        await authService.resendVerification(email)
      },

      changePassword: async (currentPassword, newPassword) => {
        set({ isLoading: true, error: null })
        try {
          await authService.changePassword({ currentPassword, newPassword })
          set({ isLoading: false })
        } catch (error) {
          set({ error: getErrorMessage(error), isLoading: false })
          throw error
        }
      },

      fetchOrganizations: async () => {
        try {
          const res = await organizationService.getMine()
          set({ organizations: res.data })
        } catch {
          // Non-critical
        }
      },

      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        organizations: state.organizations,
        needsOrgSelection: state.needsOrgSelection,
        isAuthenticated: state.isAuthenticated,
      }),
    },
  ),
)
