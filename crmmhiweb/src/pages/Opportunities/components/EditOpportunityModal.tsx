import { useEffect, useState, useCallback } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Search, X, User, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LoadingButton } from '@/components/shared/LoadingButton'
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
import { useOrganizationStore } from '@/store/useOrganizationStore'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import type { OpportunityResponse } from '@/types/opportunity.types'
import type { PersonResponse } from '@/types/person.types'

const itemSchema = z.object({
  itemName: z.string().min(1, 'Item name is required'),
  quantity: z.coerce.number().min(0, 'Must be 0 or more'),
  price: z.coerce.number().min(0, 'Must be 0 or more'),
})

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  items: z.array(itemSchema).min(1, 'At least one item is required'),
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
  const organization = useOrganizationStore((s) => s.organization)
  const fetchOrg = useOrganizationStore((s) => s.fetchCurrent)
  const isRealty = organization?.businessType === 'Realty'

  // Contact selector state
  const [selectedPerson, setSelectedPerson] = useState<{ id: string; name: string } | null>(null)
  const [contactSearch, setContactSearch] = useState('')
  const [contacts, setContacts] = useState<PersonResponse[]>([])
  const [contactPickerOpen, setContactPickerOpen] = useState(false)

  useEffect(() => { void fetchStages() }, [fetchStages])
  useEffect(() => { if (!organization) void fetchOrg() }, [organization, fetchOrg])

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
    defaultValues: {
      name: '', description: '', amount: 0, salesStageId: '', expectedCloseDateUtc: '', status: 'Open',
      items: [{ itemName: '', quantity: 1, price: 0 }],
    },
  })

  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'items' })

  useEffect(() => {
    if (!open || !opportunityId) return
    setIsFetching(true)
    opportunitiesService
      .getById(opportunityId)
      .then((res) => {
        const o = res.data
        // Prefer the new `items` array; fall back to legacy `item` string for old data.
        const items = (o.items && o.items.length > 0)
          ? o.items.map((i) => ({
              itemName: i.itemName,
              quantity: Number(i.quantity ?? 0),
              price: Number(i.price ?? 0),
            }))
          : [{ itemName: o.item ?? '', quantity: 1, price: 0 }]
        form.reset({
          name: o.name,
          description: o.description ?? '',
          items,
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
      setContactError('')
    }
    onOpenChange(open)
  }

  const [contactError, setContactError] = useState('')

  const onSubmit = async (values: FormValues) => {
    if (!selectedPerson) {
      setContactError('Contact is required')
      return
    }
    const items = isRealty ? values.items.slice(0, 1) : values.items
    setIsLoading(true)
    try {
      const payload = {
        name: values.name,
        description: values.description || undefined,
        item: items[0]?.itemName ?? '',
        items,
        amount: values.amount,
        salesStageId: values.salesStageId ? Number(values.salesStageId) : null,
        expectedCloseDateUtc: values.expectedCloseDateUtc
          ? new Date(values.expectedCloseDateUtc).toISOString()
          : undefined,
        status: values.status,
        personId: selectedPerson.id,
      }
      const res = await opportunitiesService.update(opportunityId, payload)
      toast.success('Deal updated')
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
      >
        <DialogHeader>
          <DialogTitle>Edit Deal</DialogTitle>
        </DialogHeader>
        {isFetching ? (
          <PageLoader />
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              {/* Contact Selector */}
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Contact *</label>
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
                                setContactError('')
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
                {contactError && <p className="text-sm font-medium text-destructive">{contactError}</p>}
              </div>

              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Project Name *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>
              )} />

              {/* Items — Realty: 1 row only, no add/remove. Trading: dynamic list. */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">{isRealty ? 'Item *' : 'Items *'}</label>
                  {!isRealty && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => append({ itemName: '', quantity: 1, price: 0 })}
                    >
                      <Plus className="h-3 w-3 mr-1" /> Add item
                    </Button>
                  )}
                </div>
                <div className="space-y-2">
                  {fields.map((row, idx) => (
                    <div key={row.id} className="grid grid-cols-12 gap-2 items-start">
                      <div className="col-span-6">
                        <FormField control={form.control} name={`items.${idx}.itemName`} render={({ field }) => (
                          <FormItem><FormControl><Input placeholder="Item name" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                      </div>
                      <div className="col-span-2">
                        <FormField control={form.control} name={`items.${idx}.quantity`} render={({ field }) => (
                          <FormItem><FormControl><Input type="number" step="0.01" placeholder="Qty" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                      </div>
                      <div className="col-span-3">
                        <FormField control={form.control} name={`items.${idx}.price`} render={({ field }) => (
                          <FormItem><FormControl><Input type="number" step="0.01" placeholder="Price" {...field} /></FormControl><FormMessage /></FormItem>
                        )} />
                      </div>
                      <div className="col-span-1 flex justify-end pt-1">
                        {!isRealty && fields.length > 1 && (
                          <Button type="button" variant="ghost" size="icon" className="h-8 w-8" onClick={() => remove(idx)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {isRealty && (
                  <p className="text-xs text-muted-foreground">Realty deals are limited to one item.</p>
                )}
              </div>

              <FormField control={form.control} name="amount" render={({ field }) => (
                <FormItem><FormLabel>Amount *</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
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
                <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isLoading}>Cancel</Button>
                <LoadingButton type="submit" loading={isLoading} loadingText="Saving...">
                  Update Deal
                </LoadingButton>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}
