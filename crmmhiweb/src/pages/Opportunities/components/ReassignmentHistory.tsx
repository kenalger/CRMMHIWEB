import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { isAxiosError } from 'axios'
import { ArrowRight, History, UserRound } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { opportunitiesService } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import type { ReassignmentHistoryResponse } from '@/types/opportunity.types'

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

interface Props {
  opportunityId: string
  /** When true, renders without the surrounding Card chrome — useful when
   *  the component is already inside a Dialog that supplies its own title. */
  bare?: boolean
}

export function ReassignmentHistory({ opportunityId, bare = false }: Props) {
  const [entries, setEntries] = useState<ReassignmentHistoryResponse[] | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)
    opportunitiesService
      .getReassignmentHistory(opportunityId)
      .then((res) => {
        if (cancelled) return
        setEntries(res.data)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        // Treat 404 (and the legacy admin endpoint's "not found") as
        // "no history yet" rather than surfacing it as an error.
        if (isAxiosError(err) && err.response?.status === 404) {
          setEntries([])
          return
        }
        setError(getErrorMessage(err))
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [opportunityId])

  const body = (
    <>
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-3 w-48" />
                <Skeleton className="h-2 w-32" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && error && (
        <p className="text-sm text-red-600">{error}</p>
      )}

      {!isLoading && !error && entries && entries.length === 0 && (
        <p className="py-2 text-sm text-muted-foreground">
          This deal hasn’t been reassigned. The current owner is the original
          owner.
        </p>
      )}

      {!isLoading && entries && entries.length > 0 && (
        <ol className="space-y-3">
          {entries.map((e, idx) => {
            const isSelfClaim = e.reassignedByUserId === e.toUserId
            return (
              <li key={e.id} className="relative pl-7">
                <span className="absolute left-2 top-1.5 -translate-x-1/2 inline-block h-2 w-2 rounded-full bg-primary" />
                {idx < entries.length - 1 && (
                  <span className="absolute left-2 top-4 -translate-x-1/2 w-px h-full bg-border" />
                )}
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-[10px]">
                      {getInitials(e.fromUserName || '—')}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{e.fromUserName || 'Unassigned'}</span>
                  <ArrowRight className="h-3 w-3 text-muted-foreground" />
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-[10px]">
                      {getInitials(e.toUserName || '—')}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{e.toUserName || 'Unassigned'}</span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground flex flex-wrap items-center gap-1.5">
                  <UserRound className="h-3 w-3" />
                  {isSelfClaim
                    ? <>Self-claimed</>
                    : <>by <span className="text-foreground/80">{e.reassignedByUserName || 'system'}</span></>
                  }
                  <span aria-hidden>·</span>
                  <time dateTime={e.reassignedAtUtc}>
                    {format(new Date(e.reassignedAtUtc), 'PPp')}
                  </time>
                </div>
                {e.reason && (
                  <p className="mt-1 text-xs text-muted-foreground italic">
                    “{e.reason}”
                  </p>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </>
  )

  if (bare) return body

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <History className="h-4 w-4 text-muted-foreground" />
          Reassignment History
        </CardTitle>
      </CardHeader>
      <CardContent>{body}</CardContent>
    </Card>
  )
}
