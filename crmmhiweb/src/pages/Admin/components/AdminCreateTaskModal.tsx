import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { LoadingButton } from '@/components/shared/LoadingButton'
import { Input } from '@/components/ui/input'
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
import { useOrganizationStore } from '@/store/useOrganizationStore'
import { useAdminStore } from '@/store/useAdminStore'
import { getErrorMessage } from '@/services/api'

const schema = z.object({
  assignToUserId: z.string().min(1, 'Please select a team member'),
  description: z.string().min(1, 'Description is required'),
  priority: z.string().min(1, 'Priority is required'),
  completeAt: z.string().min(1, 'Due date is required'),
})

type FormValues = z.infer<typeof schema>

interface AdminCreateTaskModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function AdminCreateTaskModal({ open, onOpenChange, onSuccess }: AdminCreateTaskModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { members, fetchMembers } = useOrganizationStore()
  const { createTask } = useAdminStore()

  useEffect(() => {
    if (open) void fetchMembers()
  }, [open, fetchMembers])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { assignToUserId: '', description: '', priority: 'Medium', completeAt: '' },
  })

  const handleOpenChange = (open: boolean) => {
    if (!open) form.reset()
    onOpenChange(open)
  }

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      await createTask({
        assignToUserId: Number(values.assignToUserId),
        description: values.description,
        priority: values.priority,
        completeAt: new Date(values.completeAt).toISOString(),
        opportunityId: null,
      })
      toast.success('Task created and assigned')
      handleOpenChange(false)
      onSuccess?.()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Task for Team</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Description *</FormLabel>
                <FormControl><Input placeholder="Task description" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="assignToUserId" render={({ field }) => (
              <FormItem>
                <FormLabel>Assign To *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select member" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {members.filter((m) => m.role !== 'Admin' && m.role !== 'Supervisor').map((m) => (
                      <SelectItem key={m.userId} value={String(m.userId)}>
                        {m.firstName} {m.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="priority" render={({ field }) => (
              <FormItem>
                <FormLabel>Priority *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                  <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="completeAt" render={({ field }) => (
              <FormItem>
                <FormLabel>Due Date *</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isLoading}>Cancel</Button>
              <LoadingButton type="submit" loading={isLoading} loadingText="Creating...">
                Create Task
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
