import { useEffect, useState, useCallback } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Search, X, User } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { opportunitiesService } from '@/services/opportunitiesService'
import { peopleService } from '@/services/peopleService'
import { getErrorMessage } from '@/services/api'
import { useSalesStageStore } from '@/store/useSalesStageStore'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import type { OpportunityResponse } from '@/types/opportunity.types'
import type { PersonResponse } from '@/types/person.types'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  item: z.string().min(1, 'Item is required'),
  amount: z.coerce.number().min(0, 'Amount must be positive'),
  salesStageId: z.string().optional(),
  expectedCloseDateUtc: z.string().optional(),
  status: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface EditOpportunityModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  opportunityId: string
  onSuccess?: (updated: OpportunityResponse) => void
}

export function EditOpportunityModal({ open, onOpenChange, opportunityId, onSuccess }: EditOpportunityModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const { stages, fetchStages } = useSalesStageStore()

  // Contact selector state
  const [selectedPerson, setSelectedPerson] = useState<{ id: string; name: string } | null>(null)
  const [contactSearch, setContactSearch] = useState('')
  const [contacts, setContacts] = useState<PersonResponse[]>([])
  const [contactPickerOpen, setContactPickerOpen] = useState(false)

  useEffect(() => { void fetchStages() }, [fetchStages])

  const searchContacts = useCallback(async (query: string) => {
    try {
      const res = await peopleService.getMyContacts(1, 10, query || undefined)
      setContacts(res.data.items)
    } catch {
      setContacts([])
    }
  }, [])

  useEffect(() => {
    if (!contactPickerOpen) return
    const timer = setTimeout(() => { void searchContacts(contactSearch) }, 300)
    return () => clearTimeout(timer)
  }, [contactSearch, contactPickerOpen, searchContacts])

  const form = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: { name: '', description: '', item: '', amount: 0, salesStageId: '', expectedCloseDateUtc: '', status: 'Open' },
  })

  useEffect(() => {
    if (!open || !opportunityId) return
    setIsFetching(true)
    opportunitiesService
      .getById(opportunityId)
      .then((res) => {
        const o = res.data
        form.reset({
          name: o.name,
          description: o.description ?? '',
          item: o.item,
          amount: o.amount,
          salesStageId: o.salesStageId ? String(o.salesStageId) : '',
          expectedCloseDateUtc: o.expectedCloseDateUtc ? o.expectedCloseDateUtc.split('T')[0] : '',
          status: o.status,
        })
        if (o.personId && o.personName) {
          setSelectedPerson({ id: o.personId, name: o.personName })
        } else {
          setSelectedPerson(null)
        }
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsFetching(false))
  }, [open, opportunityId, form])

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      form.reset()
      setSelectedPerson(null)
      setContactSearch('')
      setContactPickerOpen(false)
    }
    onOpenChange(open)
  }

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      const payload = {
        name: values.name,
        description: values.description || undefined,
        item: values.item,
        amount: values.amount,
        salesStageId: values.salesStageId ? Number(values.salesStageId) : null,
        expectedCloseDateUtc: values.expectedCloseDateUtc
          ? new Date(values.expectedCloseDateUtc).toISOString()
          : undefined,
        status: values.status,
        personId: selectedPerson?.id,
      }
      const res = await opportunitiesService.update(opportunityId, payload)
      toast.success('Opportunity updated')
      handleOpenChange(false)
      onSuccess?.(res.data)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className="sm:max-w-lg max-h-[90vh] overflow-y-auto"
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
        <DialogHeader>
          <DialogTitle>Edit Opportunity</DialogTitle>
        </DialogHeader>
        {isFetching ? (
          <PageLoader />
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Contact Selector */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Contact</label>
                {selectedPerson ? (
                  <div className="flex items-center gap-2 rounded-md border px-3 py-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm flex-1">{selectedPerson.name}</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6"
                      onClick={() => setSelectedPerson(null)}
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  </div>
                ) : (
                  <div>
                    {contactPickerOpen ? (
                      <div className="space-y-2">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="Search contacts..."
                            value={contactSearch}
                            onChange={(e) => setContactSearch(e.target.value)}
                            className="pl-9"
                            autoFocus
                          />
                        </div>
                        <div className="max-h-36 overflow-y-auto rounded-md border">
                          <button
                            type="button"
                            className="w-full text-left px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
                            onClick={() => {
                              setSelectedPerson(null)
                              setContactPickerOpen(false)
                            }}
                          >
                            None
                          </button>
                          {contacts.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              className="w-full text-left px-3 py-2 text-sm hover:bg-accent flex items-center gap-2"
                              onClick={() => {
                                setSelectedPerson({ id: p.id, name: `${p.firstName} ${p.lastName}` })
                                setContactPickerOpen(false)
                                setContactSearch('')
                              }}
                            >
                              <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                                {p.firstName[0]}{p.lastName[0]}
                              </div>
                              <div>
                                <p className="font-medium">{p.firstName} {p.lastName}</p>
                                {p.companyName && <p className="text-xs text-muted-foreground">{p.companyName}</p>}
                              </div>
                            </button>
                          ))}
                          {contacts.length === 0 && (
                            <p className="px-3 py-2 text-sm text-muted-foreground">No contacts found</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        className="w-full justify-start text-muted-foreground font-normal"
                        onClick={() => setContactPickerOpen(true)}
                      >
                        <User className="h-4 w-4 mr-2" />
                        Select a contact
                      </Button>
                    )}
                  </div>
                )}
              </div>

              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Name *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="item" render={({ field }) => (
                  <FormItem><FormLabel>Item *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="amount" render={({ field }) => (
                  <FormItem><FormLabel>Amount *</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="salesStageId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sales Stage</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ''}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select stage" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {stages.filter((s) => s.isActive).map((s) => (
                          <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="expectedCloseDateUtc" render={({ field }) => (
                  <FormItem><FormLabel>Expected Close Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value ?? ''}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Open">Open</SelectItem>
                      <SelectItem value="Won">Won</SelectItem>
                      <SelectItem value="Lost">Lost</SelectItem>
                      <SelectItem value="Closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Update Opportunity'}
                </Button>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}
