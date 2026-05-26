import { useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LoadingButton } from '@/components/shared/LoadingButton'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PageHeader } from '@/components/shared/PageHeader'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { opportunitiesService } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import { useSalesStageStore } from '@/store/useSalesStageStore'
import { useOrganizationStore } from '@/store/useOrganizationStore'
import { ROUTES } from '@/router/routes'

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
  personId: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export function OpportunityForm() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const isEditing = !!id
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(isEditing)
  const { stages, fetchStages } = useSalesStageStore()
  const organization = useOrganizationStore((s) => s.organization)
  const fetchOrg = useOrganizationStore((s) => s.fetchCurrent)
  const isRealty = organization?.businessType === 'Realty'

  useEffect(() => { void fetchStages() }, [fetchStages])
  useEffect(() => { if (!organization) void fetchOrg() }, [organization, fetchOrg])

  const form = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: {
      name: '', description: '', amount: 0,
      items: [{ itemName: '', quantity: 1, price: 0 }],
      salesStageId: '', expectedCloseDateUtc: '', status: 'Open',
      personId: searchParams.get('personId') ?? '',
    },
  })

  const { fields, append, remove } = useFieldArray({ control: form.control, name: 'items' })

  useEffect(() => {
    if (!id) return
    setIsFetching(true)
    opportunitiesService.getById(id)
      .then((res) => {
        const o = res.data
        const items = (o.items && o.items.length > 0)
          ? o.items.map((i) => ({
              itemName: i.itemName,
              quantity: Number(i.quantity ?? 0),
              price: Number(i.price ?? 0),
            }))
          : [{ itemName: o.item ?? '', quantity: 1, price: 0 }]
        form.reset({
          name: o.name, description: o.description ?? '',
          items,
          amount: o.amount, salesStageId: o.salesStageId ? String(o.salesStageId) : '',
          expectedCloseDateUtc: o.expectedCloseDateUtc ? o.expectedCloseDateUtc.split('T')[0] : '',
          status: o.status, personId: o.personId ?? '',
        })
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsFetching(false))
  }, [id, form])

  const onSubmit = async (values: FormValues) => {
    const items = isRealty ? values.items.slice(0, 1) : values.items
    setIsLoading(true)
    try {
      const payload = {
        name: values.name, description: values.description || undefined,
        item: items[0]?.itemName ?? '',
        items,
        amount: values.amount,
        salesStageId: values.salesStageId ? Number(values.salesStageId) : null,
        expectedCloseDateUtc: values.expectedCloseDateUtc ? new Date(values.expectedCloseDateUtc).toISOString() : undefined,
        status: values.status, personId: values.personId || undefined,
      }
      if (isEditing && id) {
        await opportunitiesService.update(id, payload)
        toast.success('Deal updated')
        navigate(ROUTES.OPPORTUNITY_DETAIL(id))
      } else {
        const res = await opportunitiesService.create(payload)
        toast.success('Deal created')
        navigate(ROUTES.OPPORTUNITY_DETAIL(res.data.id))
      }
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  if (isFetching) return <PageLoader />

  return (
    <div className="space-y-4 max-w-2xl">
      <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.OPPORTUNITIES)}>
        <ArrowLeft className="h-4 w-4 mr-1" /> Deals
      </Button>
      <PageHeader title={isEditing ? 'Edit Deal' : 'New Deal'} />
      <Card>
        <CardHeader><CardTitle className="text-base">Deal Information</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Project Name *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>
              )} />

              {/* Items — Realty: 1 row only. Trading: dynamic list. */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <FormLabel>{isRealty ? 'Item *' : 'Items *'}</FormLabel>
                  {!isRealty && (
                    <Button type="button" variant="outline" size="sm"
                      onClick={() => append({ itemName: '', quantity: 1, price: 0 })}>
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
                {isEditing && (
                  <FormField control={form.control} name="expectedCloseDateUtc" render={({ field }) => (
                    <FormItem><FormLabel>Expected Close Date</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                  )} />
                )}
              </div>
              {isEditing && (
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
              )}
              <div className="flex gap-2 pt-2">
                <LoadingButton type="submit" loading={isLoading} loadingText="Saving...">
                  {isEditing ? 'Update' : 'Create'}
                </LoadingButton>
                <Button type="button" variant="outline" onClick={() => navigate(ROUTES.OPPORTUNITIES)} disabled={isLoading}>Cancel</Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
