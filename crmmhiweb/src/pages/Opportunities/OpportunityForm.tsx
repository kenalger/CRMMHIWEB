import { useEffect, useState } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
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
import { ROUTES } from '@/router/routes'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().optional(),
  item: z.string().min(1, 'Item is required'),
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

  useEffect(() => { void fetchStages() }, [fetchStages])

  const form = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: {
      name: '', description: '', item: '', amount: 0,
      salesStageId: '', expectedCloseDateUtc: '', status: 'Open',
      personId: searchParams.get('personId') ?? '',
    },
  })

  useEffect(() => {
    if (!id) return
    setIsFetching(true)
    opportunitiesService.getById(id)
      .then((res) => {
        const o = res.data
        form.reset({
          name: o.name, description: o.description ?? '', item: o.item,
          amount: o.amount, salesStageId: o.salesStageId ? String(o.salesStageId) : '',
          expectedCloseDateUtc: o.expectedCloseDateUtc ? o.expectedCloseDateUtc.split('T')[0] : '',
          status: o.status, personId: o.personId ?? '',
        })
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsFetching(false))
  }, [id, form])

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      const payload = {
        name: values.name, description: values.description || undefined,
        item: values.item, amount: values.amount,
        salesStageId: values.salesStageId ? Number(values.salesStageId) : null,
        expectedCloseDateUtc: values.expectedCloseDateUtc ? new Date(values.expectedCloseDateUtc).toISOString() : undefined,
        status: values.status, personId: values.personId || undefined,
      }
      if (isEditing && id) {
        await opportunitiesService.update(id, payload)
        toast.success('Opportunity updated')
        navigate(ROUTES.OPPORTUNITY_DETAIL(id))
      } else {
        const res = await opportunitiesService.create(payload)
        toast.success('Opportunity created')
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
        <ArrowLeft className="h-4 w-4 mr-1" /> Opportunities
      </Button>
      <PageHeader title={isEditing ? 'Edit Opportunity' : 'New Opportunity'} />
      <Card>
        <CardHeader><CardTitle className="text-base">Opportunity Information</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : isEditing ? 'Update' : 'Create'}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate(ROUTES.OPPORTUNITIES)}>Cancel</Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
