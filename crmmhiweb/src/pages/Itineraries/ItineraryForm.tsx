import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LoadingButton } from '@/components/shared/LoadingButton'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { PageHeader } from '@/components/shared/PageHeader'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { itinerariesService } from '@/services/itinerariesService'
import { getErrorMessage } from '@/services/api'
import { ROUTES } from '@/router/routes'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  status: z.string().optional(),
})
type FormValues = z.infer<typeof schema>

export function ItineraryForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEditing = !!id
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(isEditing)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', description: '', status: 'Active' },
  })

  useEffect(() => {
    if (!id) return
    setIsFetching(true)
    itinerariesService.getById(id)
      .then((res) => {
        const it = res.data
        form.reset({ title: it.title, description: it.description, status: it.status })
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsFetching(false))
  }, [id, form])

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      if (isEditing && id) {
        await itinerariesService.update(id, {
          title: values.title, description: values.description,
          status: values.status ?? 'Active', opportunityId: null,
        })
        toast.success('Itinerary updated')
        navigate(ROUTES.ITINERARY_DETAIL(id))
      } else {
        const res = await itinerariesService.create({
          title: values.title, description: values.description, opportunityId: null,
        })
        toast.success('Itinerary created')
        navigate(ROUTES.ITINERARY_DETAIL(res.data.id))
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
      <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.ITINERARIES)}>
        <ArrowLeft className="h-4 w-4 mr-1" /> Itineraries
      </Button>
      <PageHeader title={isEditing ? 'Edit Itinerary' : 'New Itinerary'} />
      <Card>
        <CardHeader><CardTitle className="text-base">Itinerary Information</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem><FormLabel>Title *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description *</FormLabel><FormControl><Textarea rows={4} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              {isEditing && (
                <FormField control={form.control} name="status" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ''}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="Inactive">Inactive</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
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
                <Button type="button" variant="outline" onClick={() => navigate(ROUTES.ITINERARIES)} disabled={isLoading}>Cancel</Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
