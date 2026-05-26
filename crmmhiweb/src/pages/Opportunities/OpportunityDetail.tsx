import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { Edit, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { opportunitiesService } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import { ROUTES } from '@/router/routes'
import { ActivityLog } from './components/ActivityLog'
import { EditOpportunityModal } from './components/EditOpportunityModal'
import { ReassignmentHistory } from './components/ReassignmentHistory'
import type { OpportunityResponse } from '@/types/opportunity.types'

function formatCurrency(amount: number) {
  return amount.toLocaleString('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 })
}

export function OpportunityDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [opp, setOpp] = useState<OpportunityResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)

  useEffect(() => {
    if (!id) return
    opportunitiesService
      .getById(id)
      .then((res) => setOpp(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [id])

  if (isLoading) return <PageLoader />
  if (!opp) return <p className="text-muted-foreground">Deal not found.</p>

  const fields = [
    { label: 'Item', value: opp.item },
    { label: 'Amount', value: formatCurrency(opp.amount) },
    { label: 'Stage', value: opp.salesStageName ?? '—' },
    { label: 'Rating', value: opp.rating },
    { label: 'Contact', value: opp.personName ?? '—' },
    { label: 'Close Date', value: opp.expectedCloseDateUtc ? format(new Date(opp.expectedCloseDateUtc), 'PPP') : '—' },
    { label: 'Close Reason', value: opp.closeReason ?? '—' },
    { label: 'Created', value: format(new Date(opp.createdAtUtc), 'PPP') },
  ]

  return (
    <div className="space-y-4 max-w-2xl">
      <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.OPPORTUNITIES)}>
        <ArrowLeft className="h-4 w-4 mr-1" /> Deals
      </Button>
      <PageHeader
        title={opp.name}
        action={
          opp.status !== 'Won' && opp.status !== 'Lost' ? (
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Edit className="h-4 w-4 mr-1" /> Edit
            </Button>
          ) : undefined
        }
      />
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
      {id && <ReassignmentHistory opportunityId={id} />}
      {id && <ActivityLog opportunityId={id} dealStatus={opp.status} />}

      <EditOpportunityModal
        open={editOpen}
        onOpenChange={setEditOpen}
        opportunityId={opp.id}
        onSuccess={(updated) => setOpp(updated)}
      />
    </div>
  )
}
