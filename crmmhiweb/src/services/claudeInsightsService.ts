import { api } from './api'
import type { ChatRequest, ClaudeInsightsResponse } from '@/types/claudeInsights.types'

export const claudeInsightsService = {
  summarize: (opportunityId: string) =>
    api.post<ClaudeInsightsResponse>(`/api/claude-insights/summarize/${opportunityId}`),

  draftEmail: (opportunityId: string) =>
    api.post<ClaudeInsightsResponse>(`/api/claude-insights/draft-email/${opportunityId}`),

  scoreLead: (opportunityId: string) =>
    api.post<ClaudeInsightsResponse>(`/api/claude-insights/score-lead/${opportunityId}`),

  chat: (request: ChatRequest) =>
    api.post<ClaudeInsightsResponse>('/api/claude-insights/chat', request),
}
