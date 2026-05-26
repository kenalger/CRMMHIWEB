import { useEffect } from 'react'
import { Sparkles, FileText, Mail, Target, MessageSquare } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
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
    <div className="space-y-6 max-w-5xl">
      {/* Hero Banner */}
      <div className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-primary/5 via-primary/10 to-primary/5 p-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl" />
        <div className="relative flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 ring-1 ring-primary/20 flex-shrink-0">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight">Claude Insights</h1>
              <Badge variant="secondary" className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0">
                AI Powered
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground max-w-lg">
              Leverage AI to summarize deals, draft personalized emails, score leads, and get strategic sales advice — all in one place.
            </p>
          </div>
        </div>
      </div>

      {/* Tabbed Content */}
      <Tabs defaultValue="summarize" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 h-12">
          <TabsTrigger value="summarize" className="gap-2 text-xs sm:text-sm">
            <FileText className="h-4 w-4 flex-shrink-0" />
            <span className="hidden sm:inline">Summarize</span>
          </TabsTrigger>
          <TabsTrigger value="email" className="gap-2 text-xs sm:text-sm">
            <Mail className="h-4 w-4 flex-shrink-0" />
            <span className="hidden sm:inline">Draft Email</span>
          </TabsTrigger>
          <TabsTrigger value="scoring" className="gap-2 text-xs sm:text-sm">
            <Target className="h-4 w-4 flex-shrink-0" />
            <span className="hidden sm:inline">Lead Score</span>
          </TabsTrigger>
          <TabsTrigger value="chatbot" className="gap-2 text-xs sm:text-sm">
            <MessageSquare className="h-4 w-4 flex-shrink-0" />
            <span className="hidden sm:inline">Chatbot</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="summarize">
          <SummarizeTab />
        </TabsContent>
        <TabsContent value="email">
          <DraftEmailTab />
        </TabsContent>
        <TabsContent value="scoring">
          <LeadScoringTab />
        </TabsContent>
        <TabsContent value="chatbot">
          <ChatbotTab />
        </TabsContent>
      </Tabs>
    </div>
  )
}
