import { create } from 'zustand'
import { organizationService } from '@/services/organizationService'
import { getErrorMessage } from '@/services/api'
import type { MemberResponse, OrganizationResponse } from '@/types/organization.types'

interface OrganizationState {
  organization: OrganizationResponse | null
  members: MemberResponse[]
  isLoading: boolean
  error: string | null

  fetchCurrent: () => Promise<void>
  fetchMembers: () => Promise<void>
  createOrganization: (name: string) => Promise<void>
  joinOrganization: (inviteCode: string) => Promise<void>
  removeMember: (memberId: number) => Promise<void>
  updateMemberRole: (memberId: number, role: 'CoAdmin' | 'Member') => Promise<void>
  reset: () => void
}

export const useOrganizationStore = create<OrganizationState>()((set) => ({
  organization: null,
  members: [],
  isLoading: false,
  error: null,

  fetchCurrent: async () => {
    set({ isLoading: true, error: null })
    try {
      const res = await organizationService.getCurrent()
      set({ organization: res.data, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  fetchMembers: async () => {
    set({ isLoading: true, error: null })
    try {
      const res = await organizationService.getMembers()
      set({ members: res.data, isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
    }
  },

  createOrganization: async (name) => {
    set({ isLoading: true, error: null })
    try {
      const res = await organizationService.create({ name })
      // Backend returns AuthResponse with fresh token — update auth store
      const { useAuthStore } = await import('./useAuthStore')
      useAuthStore.setState({
        token: res.data.token,
        user: res.data.user,
        isAuthenticated: true,
      })
      set({ isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
      throw error
    }
  },

  joinOrganization: async (inviteCode) => {
    set({ isLoading: true, error: null })
    try {
      const res = await organizationService.join({ inviteCode })
      // Backend returns AuthResponse with fresh token — update auth store
      const { useAuthStore } = await import('./useAuthStore')
      useAuthStore.setState({
        token: res.data.token,
        user: res.data.user,
        isAuthenticated: true,
      })
      set({ isLoading: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
      throw error
    }
  },

  removeMember: async (memberId) => {
    set({ isLoading: true, error: null })
    try {
      await organizationService.removeMember(memberId)
      set((state) => ({
        members: state.members.filter((m) => m.id !== memberId),
        isLoading: false,
      }))
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
      throw error
    }
  },

  updateMemberRole: async (memberId, role) => {
    set({ isLoading: true, error: null })
    try {
      await organizationService.updateMemberRole({ memberId, role })
      set((state) => ({
        members: state.members.map((m) => (m.id === memberId ? { ...m, role } : m)),
        isLoading: false,
      }))
    } catch (error) {
      set({ error: getErrorMessage(error), isLoading: false })
      throw error
    }
  },

  reset: () => set({ organization: null, members: [], isLoading: false, error: null }),
}))
