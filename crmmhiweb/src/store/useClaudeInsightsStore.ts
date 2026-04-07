import { create } from 'zustand'
import { claudeInsightsService } from '@/services/claudeInsightsService'
import { getErrorMessage } from '@/services/api'
import type { ChatMessage } from '@/types/claudeInsights.types'

interface ClaudeInsightsState {
  result: string | null
  isGenerating: boolean
  chatMessages: ChatMessage[]
  isChatLoading: boolean
  error: string | null

  summarize: (opportunityId: string) => Promise<void>
  draftEmail: (opportunityId: string) => Promise<void>
  scoreLead: (opportunityId: string) => Promise<void>
  sendChat: (message: string) => Promise<void>
  clearResult: () => void
  clearChat: () => void
  reset: () => void
}

export const useClaudeInsightsStore = create<ClaudeInsightsState>()((set, get) => ({
  result: null,
  isGenerating: false,
  chatMessages: [],
  isChatLoading: false,
  error: null,

  summarize: async (opportunityId) => {
    set({ isGenerating: true, error: null, result: null })
    try {
      const res = await claudeInsightsService.summarize(opportunityId)
      set({ result: res.data.result, isGenerating: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isGenerating: false })
    }
  },

  draftEmail: async (opportunityId) => {
    set({ isGenerating: true, error: null, result: null })
    try {
      const res = await claudeInsightsService.draftEmail(opportunityId)
      set({ result: res.data.result, isGenerating: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isGenerating: false })
    }
  },

  scoreLead: async (opportunityId) => {
    set({ isGenerating: true, error: null, result: null })
    try {
      const res = await claudeInsightsService.scoreLead(opportunityId)
      set({ result: res.data.result, isGenerating: false })
    } catch (error) {
      set({ error: getErrorMessage(error), isGenerating: false })
    }
  },

  sendChat: async (message) => {
    const history = get().chatMessages
    const userMessage: ChatMessage = { role: 'user', content: message }
    set({ chatMessages: [...history, userMessage], isChatLoading: true, error: null })
    try {
      const res = await claudeInsightsService.chat({ message, history })
      const assistantMessage: ChatMessage = { role: 'assistant', content: res.data.result }
      set((state) => ({
        chatMessages: [...state.chatMessages, assistantMessage],
        isChatLoading: false,
      }))
    } catch (error) {
      set({ error: getErrorMessage(error), isChatLoading: false })
    }
  },

  clearResult: () => set({ result: null, error: null }),
  clearChat: () => set({ chatMessages: [], error: null }),
  reset: () => set({ result: null, isGenerating: false, chatMessages: [], isChatLoading: false, error: null }),
}))
