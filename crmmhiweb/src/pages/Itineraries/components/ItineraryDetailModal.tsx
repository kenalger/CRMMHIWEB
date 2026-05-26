import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Edit } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { itinerariesService } from '@/services/itinerariesService'
import { getErrorMessage } from '@/services/api'
import { EditItineraryModal } from './EditItineraryModal'
import type { ItineraryResponse } from '@/types/itinerary.types'

interface ItineraryDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itineraryId: string
  onSuccess?: () => void
}

export function ItineraryDetailModal({ open, onOpenChange, itineraryId, onSuccess }: ItineraryDetailModalProps) {
  const [itinerary, setItinerary] = useState<ItineraryResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [editOpen, setEditOpen] = useState(false)

  useEffect(() => {
    if (!open || !itineraryId) return
    setIsLoading(true)
    itinerariesService.getById(itineraryId)
      .then((res) => setItinerary(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [open, itineraryId])

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader className="flex flex-row items-center justify-between pr-8">
            <DialogTitle>{itinerary?.title ?? 'Itinerary Details'}</DialogTitle>
            {itinerary && (
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                <Edit className="h-4 w-4 mr-1" /> Edit
              </Button>
            )}
          </DialogHeader>

          {isLoading ? (
            <PageLoader />
          ) : itinerary ? (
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
          ) : null}
        </DialogContent>
      </Dialog>

      {itinerary && (
        <EditItineraryModal
          open={editOpen}
          onOpenChange={setEditOpen}
          itineraryId={itineraryId}
          onSuccess={(updated) => {
            setItinerary(updated)
            onSuccess?.()
          }}
        />
      )}
    </>
  )
}
