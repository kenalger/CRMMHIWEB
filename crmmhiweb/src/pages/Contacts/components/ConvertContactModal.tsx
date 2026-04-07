import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { peopleService } from '@/services/peopleService'
import { getErrorMessage } from '@/services/api'

const schema = z.object({
  opportunityName: z.string().min(1, 'Opportunity name is required'),
  item: z.string().min(1, 'Item/product is required'),
  amount: z.coerce.number().min(0, 'Amount must be 0 or greater'),
  expectedCloseDateUtc: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface ConvertContactModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  contactId: string
  contactName: string
  onSuccess?: (opportunityId: string) => void
}

export function ConvertContactModal({ open, onOpenChange, contactId, contactName, onSuccess }: ConvertContactModalProps) {
  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: { opportunityName: '', item: '', amount: 0, expectedCloseDateUtc: '' },
  })

  const handleOpenChange = (open: boolean) => {
    if (!open) form.reset()
    onOpenChange(open)
  }

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      const res = await peopleService.convert(contactId, {
        opportunityName: values.opportunityName,
        item: values.item,
        amount: values.amount,
        expectedCloseDateUtc: values.expectedCloseDateUtc
          ? new Date(values.expectedCloseDateUtc).toISOString()
          : undefined,
      })
      toast.success('Contact converted to opportunity')
      handleOpenChange(false)
      onSuccess?.(res.data.opportunity.id)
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
          <DialogTitle>Convert to Opportunity</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Convert <span className="font-medium">{contactName}</span> into a new opportunity.
        </p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField control={form.control} name="opportunityName" render={({ field }) => (
              <FormItem>
                <FormLabel>Opportunity Name *</FormLabel>
                <FormControl><Input placeholder="e.g. New deal" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="item" render={({ field }) => (
              <FormItem>
                <FormLabel>Item / Product *</FormLabel>
                <FormControl><Input placeholder="e.g. Web Development" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="amount" render={({ field }) => (
              <FormItem>
                <FormLabel>Amount *</FormLabel>
                <FormControl><Input type="number" min={0} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="expectedCloseDateUtc" render={({ field }) => (
              <FormItem>
                <FormLabel>Expected Close Date</FormLabel>
                <FormControl>
                  <Input type="date" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>Cancel</Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Converting...' : 'Convert'}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
