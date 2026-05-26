import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { LoadingButton } from '@/components/shared/LoadingButton'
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
import { useOrganizationStore } from '@/store/useOrganizationStore'
import { useAdminStore } from '@/store/useAdminStore'
import { getErrorMessage } from '@/services/api'

const schema = z.object({
  newOwnerUserId: z.string().min(1, 'Please select a team member'),
  reason: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface ReassignProspectModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  prospectId: string
  prospectName: string
  onSuccess?: () => void
}

export function ReassignProspectModal({ open, onOpenChange, prospectId, prospectName, onSuccess }: ReassignProspectModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const { members, fetchMembers } = useOrganizationStore()
  const { reassignProspect } = useAdminStore()

  useEffect(() => {
    if (open) void fetchMembers()
  }, [open, fetchMembers])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { newOwnerUserId: '', reason: '' },
  })

  const handleOpenChange = (open: boolean) => {
    if (!open) form.reset()
    onOpenChange(open)
  }

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      await reassignProspect(prospectId, {
        newOwnerUserId: Number(values.newOwnerUserId),
        reason: values.reason || undefined,
      })
      toast.success('Deal reassigned')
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
          <DialogTitle>Reassign Deal</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Reassign <span className="font-medium">{prospectName}</span> to a different team member.
        </p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="newOwnerUserId" render={({ field }) => (
              <FormItem>
                <FormLabel>Assign To *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl><SelectTrigger><SelectValue placeholder="Select member" /></SelectTrigger></FormControl>
                  <SelectContent>
                    {members.map((m) => (
                      <SelectItem key={m.userId} value={String(m.userId)}>
                        {m.firstName} {m.lastName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="reason" render={({ field }) => (
              <FormItem>
                <FormLabel>Reason</FormLabel>
                <FormControl><Textarea placeholder="Optional reason for reassignment..." {...field} /></FormControl>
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
