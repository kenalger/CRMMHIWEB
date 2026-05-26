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
import { itinerariesService } from '@/services/itinerariesService'
import { getErrorMessage } from '@/services/api'
import type { ItineraryResponse } from '@/types/itinerary.types'

const schema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  status: z.string().min(1, 'Status is required'),
})

type FormValues = z.infer<typeof schema>

interface EditItineraryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  itineraryId: string
  onSuccess?: (updated: ItineraryResponse) => void
}

export function EditItineraryModal({ open, onOpenChange, itineraryId, onSuccess }: EditItineraryModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { title: '', description: '', status: 'Active' },
  })

  useEffect(() => {
    if (!open || !itineraryId) return
    setIsFetching(true)
    itinerariesService.getById(itineraryId)
      .then((res) => {
        const it = res.data
        form.reset({ title: it.title, description: it.description, status: it.status })
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setIsFetching(false))
  }, [open, itineraryId, form])

  const handleOpenChange = (open: boolean) => {
    if (!open) form.reset()
    onOpenChange(open)
  }

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      const res = await itinerariesService.update(itineraryId, {
        title: values.title,
        description: values.description,
        status: values.status,
        opportunityId: null,
      })
      toast.success('Itinerary updated')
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
          <DialogTitle>Edit Itinerary</DialogTitle>
        </DialogHeader>
        {isFetching ? (
          <PageLoader />
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem>
                  <FormLabel>Title *</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Description *</FormLabel>
                  <FormControl><Textarea rows={4} {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="status" render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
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
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => handleOpenChange(false)} disabled={isLoading}>
                  Cancel
                </Button>
                <LoadingButton type="submit" loading={isLoading} loadingText="Saving...">
                  Update Itinerary
                </LoadingButton>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}
