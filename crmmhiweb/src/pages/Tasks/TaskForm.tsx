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
import { tasksService } from '@/services/tasksService'
import { getErrorMessage } from '@/services/api'
import { ROUTES } from '@/router/routes'

const schema = z.object({
  description: z.string().min(1, 'Description is required'),
  priority: z.string().min(1, 'Priority is required'),
  completeAt: z.string().min(1, 'Due date is required'),
  status: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

export function TaskForm() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEditing = !!id
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(isEditing)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { description: '', priority: 'Medium', completeAt: '', status: 'Pending' },
  })

  useEffect(() => {
    if (!id) return
    setIsFetching(true)
    tasksService.getById(Number(id))
      .then((res) => {
        const t = res.data
        form.reset({
          description: t.description,
          priority: t.priority,
          completeAt: t.completeAt.split('T')[0],
          status: t.status,
        })
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsFetching(false))
  }, [id, form])

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      if (isEditing && id) {
        await tasksService.update(Number(id), {
          description: values.description,
          opportunityId: null,
          status: values.status ?? 'Pending',
          priority: values.priority,
          completeAt: new Date(values.completeAt).toISOString(),
        })
        toast.success('Task updated')
        navigate(ROUTES.TASK_DETAIL(Number(id)))
      } else {
        const res = await tasksService.create({
          description: values.description,
          opportunityId: null,
          priority: values.priority,
          completeAt: new Date(values.completeAt).toISOString(),
        })
        toast.success('Task created')
        navigate(ROUTES.TASK_DETAIL(res.data.id))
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
      <Button variant="ghost" size="sm" onClick={() => navigate(ROUTES.TASKS)}>
        <ArrowLeft className="h-4 w-4 mr-1" /> Tasks
      </Button>
      <PageHeader title={isEditing ? 'Edit Task' : 'New Task'} />
      <Card>
        <CardHeader><CardTitle className="text-base">Task Information</CardTitle></CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem><FormLabel>Description *</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="priority" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Priority</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="completeAt" render={({ field }) => (
                  <FormItem><FormLabel>Due Date *</FormLabel><FormControl><Input type="date" {...field} /></FormControl><FormMessage /></FormItem>
                )} />
              </div>
              {isEditing && (
                <FormField control={form.control} name="status" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value ?? ''}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="InProgress">In Progress</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
              )}
              <div className="flex gap-2 pt-2">
                <LoadingButton type="submit" loading={isLoading} loadingText="Saving...">
                  {isEditing ? 'Update Task' : 'Create Task'}
                </LoadingButton>
                <Button type="button" variant="outline" onClick={() => navigate(ROUTES.TASKS)} disabled={isLoading}>Cancel</Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  )
}
