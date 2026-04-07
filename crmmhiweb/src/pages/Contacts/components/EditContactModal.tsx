import { useEffect, useState } from 'react'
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { peopleService } from '@/services/peopleService'
import { getErrorMessage } from '@/services/api'
import { useSourceStore } from '@/store/useSourceStore'
import { PageLoader } from '@/components/shared/LoadingSpinner'
import type { PersonResponse } from '@/types/person.types'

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

interface EditContactModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  contactId: string
  onSuccess?: (updated: PersonResponse) => void
}

export function EditContactModal({ open, onOpenChange, contactId, onSuccess }: EditContactModalProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isFetching, setIsFetching] = useState(false)
  const { sources, fetchSources } = useSourceStore()

  useEffect(() => { void fetchSources() }, [fetchSources])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', email: '', phone: '', companyName: '', status: 'Qualified', sourceId: '' },
  })

  useEffect(() => {
    if (!open || !contactId) return
    setIsFetching(true)
    peopleService
      .getById(contactId)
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
  }, [open, contactId, form])

  const handleOpenChange = (open: boolean) => {
    if (!open) form.reset()
    onOpenChange(open)
  }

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
      const res = await peopleService.update(contactId, payload)
      toast.success('Contact updated')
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
      <DialogContent
        className="sm:max-w-lg"
        style={{
          ['--background' as string]: '0 0% 100%',
          ['--foreground' as string]: '142 50% 8%',
          ['--card' as string]: '0 0% 100%',
          ['--card-foreground' as string]: '142 50% 8%',
          ['--popover' as string]: '0 0% 100%',
          ['--popover-foreground' as string]: '142 50% 8%',
          ['--muted-foreground' as string]: '142 20% 40%',
          ['--muted' as string]: '142 20% 95%',
          ['--accent' as string]: '142 30% 92%',
          ['--accent-foreground' as string]: '142 50% 15%',
          ['--border' as string]: '142 71% 38%',
          ['--input' as string]: '142 71% 38%',
          ['--ring' as string]: '142 71% 38%',
          backgroundColor: 'hsl(0 0% 100%)',
          color: 'hsl(142 50% 8%)',
        }}
      >
        <DialogHeader>
          <DialogTitle>Edit Contact</DialogTitle>
        </DialogHeader>
        {isFetching ? (
          <PageLoader />
        ) : (
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="firstName" render={({ field }) => (
                  <FormItem><FormLabel>First Name *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                )} />
                <FormField control={form.control} name="lastName" render={({ field }) => (
                  <FormItem><FormLabel>Last Name *</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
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
                <FormItem><FormLabel>Company</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <div className="grid grid-cols-2 gap-4">
                <FormField control={form.control} name="status" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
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
                      <FormControl><SelectTrigger><SelectValue placeholder="Select source" /></SelectTrigger></FormControl>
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
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Update Contact'}
                </Button>
              </div>
            </form>
          </Form>
        )}
      </DialogContent>
    </Dialog>
  )
}
