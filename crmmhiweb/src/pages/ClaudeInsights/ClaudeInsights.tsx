import { useEffect } from 'react'
import { PageHeader } from '@/components/shared/PageHeader'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useClaudeInsightsStore } from '@/store/useClaudeInsightsStore'
import { SummarizeTab } from './components/SummarizeTab'
import { DraftEmailTab } from './components/DraftEmailTab'
import { LeadScoringTab } from './components/LeadScoringTab'
import { ChatbotTab } from './components/ChatbotTab'

export function ClaudeInsights() {
  const reset = useClaudeInsightsStore((s) => s.reset)

  useEffect(() => {
    return () => reset()
  }, [reset])

  return (
    <div className="space-y-4 max-w-4xl">
      <PageHeader
        title="Claude Insights"
        description="AI-powered tools to help you close more deals"
      />
      <Tabs defaultValue="summarize">
        <TabsList>
          <TabsTrigger value="summarize">Summarize</TabsTrigger>
          <TabsTrigger value="email">Draft Email</TabsTrigger>
          <TabsTrigger value="scoring">Lead Scoring</TabsTrigger>
          <TabsTrigger value="chatbot">Sales Chatbot</TabsTrigger>
        </TabsList>
        <TabsContent value="summarize" className="mt-4">
          <SummarizeTab />
        </TabsContent>
        <TabsContent value="email" className="mt-4">
          <DraftEmailTab />
        </TabsContent>
        <TabsContent value="scoring" className="mt-4">
          <LeadScoringTab />
        </TabsContent>
        <TabsContent value="chatbot" className="mt-4">
          <ChatbotTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
