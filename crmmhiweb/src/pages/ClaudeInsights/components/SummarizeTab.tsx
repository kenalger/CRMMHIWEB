import { useState } from 'react'
import { FileText, Copy, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useClaudeInsightsStore } from '@/store/useClaudeInsightsStore'
import { ProspectSelector } from './ProspectSelector'
import type { OpportunityResponse } from '@/types/opportunity.types'

export function SummarizeTab() {
  const [selected, setSelected] = useState<OpportunityResponse | null>(null)
  const { result, isGenerating, error, summarize, clearResult } = useClaudeInsightsStore()

  const handleSelect = (prospect: OpportunityResponse | null) => {
    setSelected(prospect)
    clearResult()
  }

  const handleGenerate = () => {
    if (!selected) return
    void summarize(selected.id)
  }

  const handleCopy = () => {
    if (result) {
      void navigator.clipboard.writeText(result)
      toast.success('Copied to clipboard')
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Select a prospect to generate an AI-powered summary of their status, activities, and next steps.
      </p>
      <ProspectSelector selected={selected} onSelect={handleSelect} />
      {selected && (
        <Button onClick={handleGenerate} disabled={isGenerating}>
          <FileText className="h-4 w-4 mr-2" />
          {isGenerating ? 'Generating...' : 'Summarize with Claude'}
        </Button>
      )}
      {isGenerating && (
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      )}
      {error && <p className="text-sm text-destructive">{error}</p>}
      {result && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-base">Summary</CardTitle>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" onClick={handleCopy}>
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={handleGenerate} disabled={isGenerating}>
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-sm whitespace-pre-wrap">{result}</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
