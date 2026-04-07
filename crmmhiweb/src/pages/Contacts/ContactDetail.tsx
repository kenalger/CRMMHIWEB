import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { Edit, ArrowLeft, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { PageHeader } from '@/components/shared/PageHeader'
import { StatusBadge } from '@/components/shared/StatusBadge'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { peopleService } from '@/services/peopleService'
import { getErrorMessage } from '@/services/api'
import { ROUTES } from '@/router/routes'
import { EditContactModal } from './components/EditContactModal'
import { NewOpportunityModal } from '../Opportunities/components/NewOpportunityModal'
import type { PersonResponse } from '@/types/person.types'

export function ContactDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [person, setPerson] = useState<PersonResponse | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [editOpen, setEditOpen] = useState(false)
  const [newOppOpen, setNewOppOpen] = useState(false)

  useEffect(() => {
    if (!id) return
    setIsLoading(true)
    peopleService
      .getById(id)
      .then((res) => setPerson(res.data))
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsLoading(false))
  }, [id])

  if (isLoading) return <PageLoader />
  if (!person) return <p className="text-muted-foreground">Contact not found.</p>

  const fields = [
    { label: 'Email', value: person.email ?? '—' },
    { label: 'Phone', value: person.phone ?? '—' },
    { label: 'Company', value: person.companyName ?? '—' },
    { label: 'Source', value: person.sourceName ?? '—' },
    { label: 'Created', value: format(new Date(person.createdAtUtc), 'PPP') },
    { label: 'Updated', value: format(new Date(person.updatedAtUtc), 'PPP') },
  ]

  return (
    <div className="space-y-4 max-w-2xl">
      <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.CONTACTS)}>
        <ArrowLeft className="h-4 w-4 mr-1" /> Contacts
      </Button>
      <PageHeader
        title={`${person.firstName} ${person.lastName}`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => setEditOpen(true)}>
              <Edit className="h-4 w-4 mr-1" /> Edit
            </Button>
          </div>
        }
      />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-base">Contact Details</CardTitle>
          <StatusBadge status={person.status} />
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {fields.map(({ label, value }) => (
              <div key={label}>
                <dt className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                  {label}
                </dt>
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
      </div>

      <EditContactModal
        open={editOpen}
        onOpenChange={setEditOpen}
        contactId={person.id}
        onSuccess={(updated) => setPerson(updated)}
      />
      <NewOpportunityModal
        open={newOppOpen}
        onOpenChange={setNewOppOpen}
      />
    </div>
  )
}
