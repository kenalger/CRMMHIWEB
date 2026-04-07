import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authService } from '@/services/authService'
import { getErrorMessage } from '@/services/api'
import type { UserData } from '@/types/auth.types'

interface AuthState {
  user: UserData | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
  error: string | null

  login: (email: string, password: string) => Promise<void>
  register: (email: string, password: string, firstName: string, lastName: string) => Promise<void>
  logout: () => void
  setUser: (user: UserData) => void
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>
  clearError: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null })
        try {
          const res = await authService.login({ email, password })
          set({
            user: res.data.user,
            token: res.data.token,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error) {
          set({ error: getErrorMessage(error), isLoading: false })
          throw error
        }
      },

      register: async (email, password, firstName, lastName) => {
        set({ isLoading: true, error: null })
        try {
          const res = await authService.register({ email, password, firstName, lastName })
          set({
            user: res.data.user,
            token: res.data.token,
            isAuthenticated: true,
            isLoading: false,
          })
        } catch (error) {
          set({ error: getErrorMessage(error), isLoading: false })
          throw error
        }
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false, error: null })
      },

      setUser: (user) => {
        set({ user })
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

      clearError: () => set({ error: null }),
    }),
    { name: 'auth-storage', partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }) },
  ),
)
