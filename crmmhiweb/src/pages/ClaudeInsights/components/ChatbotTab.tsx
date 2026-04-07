import { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useClaudeInsightsStore } from '@/store/useClaudeInsightsStore'
import { cn } from '@/lib/utils'

const SUGGESTED_PROMPTS = [
  'Summarize my top prospects',
  'What deals are at risk?',
  'Help me write a follow-up strategy',
  'What should I focus on this week?',
]

export function ChatbotTab() {
  const [input, setInput] = useState('')
  const { chatMessages, isChatLoading, error, sendChat } = useClaudeInsightsStore()
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [chatMessages, isChatLoading])

  const handleSend = () => {
    const trimmed = input.trim()
    if (!trimmed || isChatLoading) return
    setInput('')
    void sendChat(trimmed)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleSuggestion = (prompt: string) => {
    void sendChat(prompt)
  }

  return (
    <div className="flex flex-col h-[500px]">
      <ScrollArea className="flex-1 pr-4" ref={scrollRef}>
        {chatMessages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full py-12 text-center">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <h3 className="font-semibold text-lg mb-1">Sales Chatbot</h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-sm">
              Ask me anything about your prospects, deals, or sales strategy.
            </p>
            <div className="flex flex-wrap gap-2 justify-center max-w-md">
              {SUGGESTED_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleSuggestion(prompt)}
                  className="text-xs border rounded-full px-3 py-1.5 hover:bg-accent transition-colors text-muted-foreground"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-4">
            {chatMessages.map((msg, i) => (
              <div
                key={i}
                className={cn('flex gap-3', msg.role === 'user' ? 'justify-end' : 'justify-start')}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot className="h-4 w-4 text-primary" />
                  </div>
                )}
                <Card className={cn(
                  'max-w-[80%]',
                  msg.role === 'user' ? 'bg-primary text-primary-foreground' : '',
                )}>
                  <CardContent className="p-3">
                    <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                  </CardContent>
                </Card>
                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center flex-shrink-0 mt-0.5">
                    <User className="h-4 w-4" />
                  </div>
                )}
              </div>
            ))}
            {isChatLoading && (
              <div className="flex gap-3">
                <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Bot className="h-4 w-4 text-primary" />
                </div>
                <Card>
                  <CardContent className="p-3">
                    <p className="text-sm text-muted-foreground animate-pulse">Claude is thinking...</p>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {error && <p className="text-xs text-destructive px-1 py-1">{error}</p>}

      <div className="flex gap-2 pt-3 border-t">
        <Input
          placeholder="Ask about your prospects, deals, or strategy..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isChatLoading}
        />
        <Button onClick={handleSend} disabled={!input.trim() || isChatLoading} size="icon">
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  )
}
