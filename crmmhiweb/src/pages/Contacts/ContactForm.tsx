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
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PageHeader } from '@/components/shared/PageHeader'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { peopleService } from '@/services/peopleService'
import { getErrorMessage } from '@/services/api'
import { useSourceStore } from '@/store/useSourceStore'
import { ROUTES } from '@/router/routes'

const schema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')).or(z.literal('N/A')),
  phone: z.string().optional(),
  companyName: z.string().optional(),
  status: z.string().optional(),
  sourceId: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export function ContactForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEditing = !!id
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(isEditing)
  const { sources, fetchSources } = useSourceStore()

  useEffect(() => {
    void fetchSources()
  }, [fetchSources])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', companyName: '', status: 'Qualified', sourceId: '' },
  })

  useEffect(() => {
    if (!id) return
    setIsFetching(true)
    peopleService
      .getById(id)
      .then((res) => {
        const p = res.data
        form.reset({
          firstName: p.firstName,
          lastName: p.lastName,
          email: p.email ?? '',
          phone: p.phone ?? '',
          companyName: p.companyName ?? '',
          status: p.status,
          sourceId: p.sourceId ? String(p.sourceId) : '',
        })
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsFetching(false))
  }, [id, form])

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      const payload = {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email || undefined,
        phone: values.phone || undefined,
        companyName: values.companyName || undefined,
        status: values.status,
        sourceId: values.sourceId ? Number(values.sourceId) : undefined,
      }
      if (isEditing && id) {
        await peopleService.update(id, payload)
        toast.success('Contact updated')
        navigate(ROUTES.CONTACT_DETAIL(id))
      } else {
        const res = await peopleService.create(payload)
        toast.success('Contact created')
        navigate(ROUTES.CONTACT_DETAIL(res.data.id))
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
      <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.CONTACTS)}>
        <ArrowLeft className="h-4 w-4 mr-1" /> Contacts
      </Button>
      <PageHeader title={isEditing ? 'Edit Contact' : 'New Contact'} />
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Contact Information</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="firstName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>First Name *</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="lastName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Last Name *</FormLabel>
                    <FormControl><Input {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="email" render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Email</FormLabel>
                    <Button type="button" variant="ghost" size="sm" className="h-5 px-2 text-xs text-muted-foreground"
                      onClick={() => field.onChange('N/A')}>N/A</Button>
                  </div>
                  <FormControl><Input type={field.value === 'N/A' ? 'text' : 'email'} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="phone" render={({ field }) => (
                <FormItem>
                  <div className="flex items-center justify-between">
                    <FormLabel>Phone</FormLabel>
                    <Button type="button" variant="ghost" size="sm" className="h-5 px-2 text-xs text-muted-foreground"
                      onClick={() => field.onChange('N/A')}>N/A</Button>
                  </div>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="companyName" render={({ field }) => (
                <FormItem>
                  <FormLabel>Company</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="status" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Qualified">Qualified</SelectItem>
                        <SelectItem value="Unqualified">Unqualified</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="sourceId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Source</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ''}>
                      <FormControl>
                        <SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {sources.filter((s) => s.isActive).map((s) => (
                          <SelectItem key={s.id} value={String(s.id)}>{s.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="flex gap-2 pt-2">
                <LoadingButton type="submit" loading={isLoading} loadingText="Saving...">
                  {isEditing ? 'Update Contact' : 'Create Contact'}
                </LoadingButton>
                <Button type="button" variant="outline" onClick={() => navigate(ROUTES.CONTACTS)} disabled={isLoading}>
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
