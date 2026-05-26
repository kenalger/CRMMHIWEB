import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Edit, History } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { opportunitiesService } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import { ActivityLog } from './ActivityLog'
import { EditOpportunityModal } from './EditOpportunityModal'
import { ReassignmentHistory } from './ReassignmentHistory'
import type { OpportunityResponse } from '@/types/opportunity.types'

function formatCurrency(amount: number) {
  return amount.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 })
}

interface OpportunityDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  opportunityId: string
  onSuccess?: () => void
}

export function OpportunityDetailModal({ open, onOpenChange, opportunityId, onSuccess }: OpportunityDetailModalProps) {
  const [opp, setOpp] = useState<OpportunityResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)

  useEffect(() => {
    if (!open || !opportunityId) return
    setIsLoading(true)
    opportunitiesService
      .getById(opportunityId)
      .then((res) => setOpp(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [open, opportunityId])

  const fields = opp
    ? [
        { label: 'Item', value: opp.item },
        { label: 'Amount', value: formatCurrency(opp.amount) },
        { label: 'Stage', value: opp.salesStageName ?? '—' },
        { label: 'Rating', value: opp.rating },
        { label: 'Contact', value: opp.personName ?? '—' },
        { label: 'Close Date', value: opp.expectedCloseDateUtc ? format(new Date(opp.expectedCloseDateUtc), 'PPP') : '—' },
        { label: 'Close Reason', value: opp.closeReason ?? '—' },
        { label: 'Created', value: format(new Date(opp.createdAtUtc), 'PPP') },
      ]
    : []

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent
          className="sm:max-w-2xl max-h-[90vh] overflow-y-auto"
        >
          <DialogHeader className="flex flex-row items-center justify-between pr-8 gap-2">
            <DialogTitle>{opp?.name ?? ' '}</DialogTitle>
            {opp && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setHistoryOpen(true)}>
                  <History className="h-4 w-4 mr-1" /> History
                </Button>
                {opp.status !== 'Won' && opp.status !== 'Lost' && (
                  <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                    <Edit className="h-4 w-4 mr-1" /> Edit
                  </Button>
                )}
              </div>
            )}
          </DialogHeader>

          {isLoading ? (
            <PageLoader />
          ) : opp ? (
            <div className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-base">Details</CardTitle>
                  <div className="flex gap-2">
                    <StatusBadge status={opp.status} />
                    {opp.rating && <Badge variant="outline">{opp.rating}</Badge>}
                  </div>
                </CardHeader>
                <CardContent>
                  {opp.description && (
                    <p className="text-sm text-muted-foreground mb-4">{opp.description}</p>
                  )}
                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {fields.map(({ label, value }) => (
                      <div key={label}>
                        <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</dt>
                        <dd className="mt-0.5 text-sm">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </CardContent>
              </Card>

              <ActivityLog opportunityId={opportunityId} dealStatus={opp.status} />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {opp && (
        <EditOpportunityModal
          open={editOpen}
          onOpenChange={setEditOpen}
          opportunityId={opp.id}
          onSuccess={(updated) => {
            setOpp(updated)
            onSuccess?.()
          }}
        />
      )}

      <Dialog open={historyOpen} onOpenChange={setHistoryOpen}>
        <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-4 w-4 text-muted-foreground" />
              Reassignment History
            </DialogTitle>
            <DialogDescription>
              Every time this deal was reassigned, in order from most recent.
            </DialogDescription>
          </DialogHeader>
          {historyOpen && opp && (
            <ReassignmentHistory opportunityId={opp.id} bare />
          )}
        </DialogContent>
      </Dialog>
    </>
  )
}
