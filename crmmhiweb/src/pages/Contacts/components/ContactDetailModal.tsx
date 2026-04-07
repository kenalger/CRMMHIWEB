import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Edit, TrendingUp, ArrowRightLeft } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { peopleService } from '@/services/peopleService'
import { getErrorMessage } from '@/services/api'
import { EditContactModal } from './EditContactModal'
import { NewOpportunityModal } from '../../Opportunities/components/NewOpportunityModal'
import { ConvertContactModal } from './ConvertContactModal'
import type { PersonResponse } from '@/types/person.types'

const modalStyle = {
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
}

interface ContactDetailModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  contactId: string
  onSuccess?: () => void
}

export function ContactDetailModal({ open, onOpenChange, contactId, onSuccess }: ContactDetailModalProps) {
  const [person, setPerson] = useState<PersonResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [editOpen, setEditOpen] = useState(false)
  const [newOppOpen, setNewOppOpen] = useState(false)
  const [convertOpen, setConvertOpen] = useState(false)

  useEffect(() => {
    if (!open || !contactId) return
    setIsLoading(true)
    peopleService
      .getById(contactId)
      .then((res) => setPerson(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [open, contactId])

  const fields = person
    ? [
        { label: 'Email', value: person.email ?? '—' },
        { label: 'Phone', value: person.phone ?? '—' },
        { label: 'Company', value: person.companyName ?? '—' },
        { label: 'Source', value: person.sourceName ?? '—' },
        { label: 'Created', value: format(new Date(person.createdAtUtc), 'PPP') },
        { label: 'Updated', value: format(new Date(person.updatedAtUtc), 'PPP') },
      ]
    : []

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto" style={modalStyle}>
          <DialogHeader className="flex flex-row items-center justify-between pr-8">
            <DialogTitle>
              {person ? `${person.firstName} ${person.lastName}` : ' '}
            </DialogTitle>
            {person && (
              <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
                <Edit className="h-4 w-4 mr-1" /> Edit
              </Button>
            )}
          </DialogHeader>

          {isLoading ? (
            <PageLoader />
          ) : person ? (
            <div className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-base">Contact Details</CardTitle>
                  <StatusBadge status={person.status} />
                </CardHeader>
                <CardContent>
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

              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setNewOppOpen(true)}>
                  <TrendingUp className="h-4 w-4 mr-1" /> Create Opportunity
                </Button>
                <Button variant="outline" size="sm" onClick={() => setConvertOpen(true)}>
                  <ArrowRightLeft className="h-4 w-4 mr-1" /> Convert to Opportunity
                </Button>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {person && (
        <>
          <EditContactModal
            open={editOpen}
            onOpenChange={setEditOpen}
            contactId={person.id}
            onSuccess={(updated) => {
              setPerson(updated)
              onSuccess?.()
            }}
          />
          <NewOpportunityModal
            open={newOppOpen}
            onOpenChange={setNewOppOpen}
            initialPersonId={person.id}
            initialPersonName={`${person.firstName} ${person.lastName}`}
          />
          <ConvertContactModal
            open={convertOpen}
            onOpenChange={setConvertOpen}
            contactId={person.id}
            contactName={`${person.firstName} ${person.lastName}`}
            onSuccess={() => {
              onSuccess?.()
              onOpenChange(false)
            }}
          />
        </>
      )}
    </>
  )
}
