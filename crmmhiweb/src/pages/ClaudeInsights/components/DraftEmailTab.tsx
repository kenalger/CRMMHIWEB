import { useState } from 'react'
import { Mail, Copy, RefreshCw, Sparkles, CheckCheck } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer'
import { useClaudeInsightsStore } from '@/store/useClaudeInsightsStore'
import { ProspectSelector } from './ProspectSelector'
import type { OpportunityResponse } from '@/types/opportunity.types'

export function DraftEmailTab() {
  const [selected, setSelected] = useState<OpportunityResponse | null>(null)
  const [copied, setCopied] = useState(false)
  const { result, isGenerating, error, draftEmail, clearResult } = useClaudeInsightsStore()

  const handleSelect = (prospect: OpportunityResponse | null) => {
    setSelected(prospect)
    clearResult()
    setCopied(false)
  }

  const handleGenerate = () => {
    if (!selected) return
    setCopied(false)
    void draftEmail(selected.id)
  }

  const handleCopy = () => {
    if (result) {
      void navigator.clipboard.writeText(result)
      setCopied(true)
      toast.success('Copied to clipboard')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
            <Mail className="h-4.5 w-4.5 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">Draft Follow-up Email</CardTitle>
            <CardDescription>Generate a personalized follow-up email tailored to your deal's engagement history.</CardDescription>
          </div>
        </div>
      </CardHeader>
      <Separator />
      <CardContent className="pt-6 space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium">Select Deal</label>
          <ProspectSelector selected={selected} onSelect={handleSelect} />
        </div>

        {selected && !result && (
          <Button onClick={handleGenerate} disabled={isGenerating} className="w-full sm:w-auto">
            {isGenerating ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Drafting Email...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Draft Email with AI
              </>
            )}
          </Button>
        )}

        {isGenerating && (
          <div className="rounded-lg border bg-muted/30 p-6 space-y-3">
            <div className="flex items-center gap-2 mb-4">
              <div className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span className="text-xs font-medium text-muted-foreground">AI is crafting your email...</span>
            </div>
            <div className="h-3 w-2/5 rounded bg-muted animate-pulse" />
            <div className="h-3 w-full rounded bg-muted animate-pulse" />
            <div className="h-3 w-full rounded bg-muted animate-pulse" />
            <div className="h-3 w-4/5 rounded bg-muted animate-pulse" />
            <div className="h-3 w-3/5 rounded bg-muted animate-pulse" />
          </div>
        )}

        {error && (
          <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-4">
            <p className="text-sm text-destructive">{error}</p>
          </div>
        )}

        {result && (
          <div className="rounded-lg border bg-muted/20 overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-muted/40 border-b">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span className="text-sm font-medium">AI-Generated Email</span>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={handleCopy}>
                  {copied ? <CheckCheck className="h-3.5 w-3.5 mr-1.5" /> : <Copy className="h-3.5 w-3.5 mr-1.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </Button>
                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={handleGenerate} disabled={isGenerating}>
                  <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                  Regenerate
                </Button>
              </div>
            </div>
            <div className="p-5">
              <MarkdownRenderer content={result} />
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
