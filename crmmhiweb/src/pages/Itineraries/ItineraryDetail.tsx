import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { format } from 'date-fns'
import { Edit, ArrowLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { itinerariesService } from '@/services/itinerariesService'
import { getErrorMessage } from '@/services/api'
import { ROUTES } from '@/router/routes'
import type { ItineraryResponse } from '@/types/itinerary.types'

export function ItineraryDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [itinerary, setItinerary] = useState<ItineraryResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!id) return
    itinerariesService.getById(id)
      .then((res) => setItinerary(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [id])

  if (isLoading) return <PageLoader />
  if (!itinerary) return <p className="text-muted-foreground">Itinerary not found.</p>

  return (
    <div className="space-y-4 max-w-2xl">
      <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.ITINERARIES)}>
        <ArrowLeft className="h-4 w-4 mr-1" /> Itineraries
      </Button>
      <PageHeader
        title={itinerary.title}
        action={
          <Button variant="outline" size="sm" asChild>
            <Link to={ROUTES.ITINERARY_EDIT(itinerary.id)}><Edit className="h-4 w-4 mr-1" /> Edit</Link>
          </Button>
        }
      />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base">Details</CardTitle>
          <StatusBadge status={itinerary.status} />
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">{itinerary.description}</p>
          <dl className="grid grid-cols-2 gap-4">
            <div>
              <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Created</dt>
              <dd className="mt-0.5 text-sm">{format(new Date(itinerary.createdDate), 'PPP')}</dd>
            </div>
          </dl>
        </CardContent>
      </Card>
    </div>
  )
}
