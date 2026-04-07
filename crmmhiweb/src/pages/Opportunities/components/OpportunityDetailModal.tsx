import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Edit } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { opportunitiesService } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import { ActivityLog } from './ActivityLog'
import { EditOpportunityModal } from './EditOpportunityModal'
import type { OpportunityResponse } from '@/types/opportunity.types'

function formatCurrency(amount: number) {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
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
          style={{
            ['--background' as string]: '0 0% 100%',
            ['--foreground' as string]: '142 50% 8%',
            ['--card' as string]: '0 0% 100%',
            ['--card-foreground' as string]: '142 50% 8%',
            ['--popover' as string]: '0 0% 100%',
            ['--popover-foreground' as string]: '142 50% 8%',
            ['--muted-foreground' as string]: '142 20% 40%',
            ['--muted' as string]: '142 20% 95%',
            ['--accent' as string]: '142 30% 92%',
            ['--accent-foreground' as string]: '142 50% 15%',
            ['--border' as string]: '142 71% 38%',
            ['--input' as string]: '142 71% 38%',
            ['--ring' as string]: '142 71% 38%',
            backgroundColor: 'hsl(0 0% 100%)',
            color: 'hsl(142 50% 8%)',
          }}
        >
          <DialogHeader className="flex flex-row items-center justify-between pr-8">
            <DialogTitle>{opp?.name ?? ' '}</DialogTitle>
            {opp && (
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                <Edit className="h-4 w-4 mr-1" /> Edit
              </Button>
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

              <ActivityLog opportunityId={opportunityId} />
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
    </>
  )
}
