import { useState, useEffect, useCallback } from 'react'
import { Search, X, DollarSign } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { opportunitiesService } from '@/services/opportunitiesService'
import type { OpportunityResponse } from '@/types/opportunity.types'

interface ProspectSelectorProps {
  selected: OpportunityResponse | null
  onSelect: (prospect: OpportunityResponse | null) => void
}

export function ProspectSelector({ selected, onSelect }: ProspectSelectorProps) {
  const [search, setSearch] = useState('')
  const [results, setResults] = useState<OpportunityResponse[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const fetchProspects = useCallback(async (query: string) => {
    setIsLoading(true)
    try {
      const res = await opportunitiesService.getByUser(1, 10, query || undefined)
      setResults(res.data.items)
    } catch {
      setResults([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchProspects(search)
    }, 300)
    return () => clearTimeout(timer)
  }, [search, fetchProspects])

  if (selected) {
    return (
      <Card>
        <CardContent className="flex items-center justify-between p-4">
          <div>
            <p className="font-medium text-sm">{selected.name}</p>
            <p className="text-xs text-muted-foreground">
              {selected.item} &middot;{' '}
              {selected.amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })}
            </p>
          </div>
          <Button variant="ghost" size="icon" onClick={() => onSelect(null)}>
            <X className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search prospects..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      <div className="max-h-60 overflow-y-auto space-y-1">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))
        ) : results.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">No prospects found</p>
        ) : (
          results.map((prospect) => (
            <button
              key={prospect.id}
              type="button"
              onClick={() => onSelect(prospect)}
              className="w-full text-left rounded-md border p-3 hover:bg-accent transition-colors"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-sm">{prospect.name}</p>
                  <p className="text-xs text-muted-foreground">{prospect.item}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs">
                    <DollarSign className="h-3 w-3 mr-0.5" />
                    {prospect.amount.toLocaleString()}
                  </Badge>
                  {prospect.rating && (
                    <Badge variant="secondary" className="text-xs">{prospect.rating}</Badge>
                  )}
                </div>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  )
}
