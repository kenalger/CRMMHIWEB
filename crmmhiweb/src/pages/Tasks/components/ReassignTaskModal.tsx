import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { LoadingButton } from '@/components/shared/LoadingButton'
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
import { tasksService } from '@/services/tasksService'
import { getErrorMessage } from '@/services/api'
import type { TaskResponse } from '@/types/task.types'

const schema = z.object({
  newOwnerUserId: z.string().min(1, 'Please select a team member'),
})

type FormValues = z.infer<typeof schema>

interface ReassignTaskModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task: TaskResponse
  onSuccess?: (updated: TaskResponse) => void
}

export function ReassignTaskModal({ open, onOpenChange, task, onSuccess }: ReassignTaskModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { members, fetchMembers } = useOrganizationStore()

  useEffect(() => {
    if (open) void fetchMembers()
  }, [open, fetchMembers])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { newOwnerUserId: '' },
  })

  const handleOpenChange = (open: boolean) => {
    if (!open) form.reset()
    onOpenChange(open)
  }

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      const res = await tasksService.reassign(task.id, {
        newOwnerUserId: Number(values.newOwnerUserId),
      })
      toast.success('Task reassigned')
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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reassign Task</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Reassign this task to a different team member.
        </p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="newOwnerUserId" render={({ field }) => (
              <FormItem>
                <FormLabel>Assign To *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select member" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {members.filter((m) => m.role !== 'Admin' && m.role !== 'Supervisor').map((m) => (
                      <SelectItem key={m.userId} value={String(m.userId)}>
                        {m.firstName} {m.lastName}
                        {m.userId === task.ownerUserId ? ' (current)' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isLoading}>Cancel</Button>
              <LoadingButton type="submit" loading={isLoading} loadingText="Reassigning...">
                Reassign
              </LoadingButton>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
