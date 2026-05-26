import { useState, useEffect, useCallback } from 'react'
import { Search, X, User } from 'lucide-react'
import { Input } from '@/components/ui/input'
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
      const res = await opportunitiesService.getByUser(1, 10, { search: query || undefined })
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
      <div className="flex items-center gap-3 rounded-lg border bg-primary/5 p-3 ring-1 ring-primary/20">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10 flex-shrink-0">
          <User className="h-4 w-4 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{selected.name}</p>
          <p className="text-xs text-muted-foreground truncate">
            {selected.item} &middot;{' '}
            {selected.amount.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 })}
          </p>
        </div>
        <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0" onClick={() => onSelect(null)}>
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search deals by name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      <div className="max-h-56 overflow-y-auto rounded-lg border divide-y">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="p-3">
              <Skeleton className="h-4 w-2/3 mb-2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          ))
        ) : results.length === 0 ? (
          <div className="py-8 text-center">
            <Search className="h-5 w-5 text-muted-foreground/50 mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">No deals found</p>
          </div>
        ) : (
          results.map((prospect) => (
            <button
              key={prospect.id}
              type="button"
              onClick={() => onSelect(prospect)}
              className="w-full text-left p-3 hover:bg-accent/50 transition-colors"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">{prospect.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{prospect.item}</p>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <Badge variant="outline" className="text-[11px] font-medium">
                    <span className="font-bold mr-0.5">₱</span>
                    {prospect.amount.toLocaleString()}
                  </Badge>
                  {prospect.rating && (
                    <Badge variant="secondary" className="text-[11px]">{prospect.rating}</Badge>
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
