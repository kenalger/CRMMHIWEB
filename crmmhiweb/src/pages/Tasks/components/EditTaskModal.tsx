import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import { tasksService } from '@/services/tasksService'
import { getErrorMessage } from '@/services/api'
import type { TaskResponse } from '@/types/task.types'

const schema = z.object({
  description: z.string().min(1, 'Description is required'),
  priority: z.string().min(1, 'Priority is required'),
  completeAt: z.string().min(1, 'Due date is required'),
  status: z.string().min(1, 'Status is required'),
})

type FormValues = z.infer<typeof schema>

interface EditTaskModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  taskId: number
  onSuccess?: (updated: TaskResponse) => void
}

export function EditTaskModal({ open, onOpenChange, taskId, onSuccess }: EditTaskModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { description: '', priority: 'Medium', completeAt: '', status: 'Pending' },
  })

  useEffect(() => {
    if (!open || !taskId) return
    setIsFetching(true)
    tasksService.getById(taskId)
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
  }, [open, taskId, form])

  const handleOpenChange = (open: boolean) => {
    if (!open) form.reset()
    onOpenChange(open)
  }

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      const res = await tasksService.update(taskId, {
        description: values.description,
        opportunityId: null,
        status: values.status,
        priority: values.priority,
        completeAt: new Date(values.completeAt).toISOString(),
      })
      toast.success('Task updated')
      onOpenChange(false)
      onSuccess?.(res.data)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
        </DialogHeader>
        {isFetching ? (
          <PageLoader />
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Description *</FormLabel>
                  <FormControl><Textarea rows={3} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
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
                  <FormItem>
                    <FormLabel>Due Date *</FormLabel>
                    <FormControl><Input type="date" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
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
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isLoading}>
                  Cancel
                </Button>
                <LoadingButton type="submit" loading={isLoading} loadingText="Saving...">
                  Update Task
                </LoadingButton>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}
