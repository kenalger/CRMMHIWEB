import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Phone, MessageSquare, Calendar, Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { opportunitiesService } from '@/services/opportunitiesService'
import { getErrorMessage } from '@/services/api'
import type { OpportunityActivityResponse } from '@/types/activity.types'

const activityIcons = { Call: Phone, Message: MessageSquare, Meeting: Calendar }

const schema = z.object({
  type: z.enum(['Call', 'Message', 'Meeting']),
  subject: z.string().min(1, 'Subject is required'),
  location: z.string().optional(),
})
type FormValues = z.infer<typeof schema>

interface ActivityLogProps {
  opportunityId: string
}

export function ActivityLog({ opportunityId }: ActivityLogProps) {
  const [activities, setActivities] = useState<OpportunityActivityResponse[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [open, setOpen] = useState(false)

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'Call', subject: '', location: '' },
  })

  useEffect(() => {
    opportunitiesService
      .getActivities(opportunityId)
      .then((res) => setActivities(Array.isArray(res.data) ? res.data : []))
      .catch(() => {})
      .finally(() => setIsLoading(false))
  }, [opportunityId])

  const onSubmit = async (values: FormValues) => {
    try {
      const res = await opportunitiesService.createActivity(opportunityId, {
        type: values.type,
        subject: values.subject,
        location: values.location || undefined,
      })
      setActivities((prev) => [res.data, ...prev])
      form.reset()
      setOpen(false)
      toast.success('Activity logged')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-base">Activity Log</CardTitle>
          <Button size="sm" variant="outline" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Log Activity
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-sm text-muted-foreground">Loading...</p>
          ) : activities.length === 0 ? (
            <p className="text-sm text-muted-foreground">No activities yet</p>
          ) : (
            <div className="space-y-3">
              {activities.map((a) => {
                const Icon = activityIcons[a.type]
                return (
                  <div key={a.id} className="flex gap-3">
                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{a.subject}</p>
                      {a.location && (
                        <p className="text-xs text-muted-foreground">{a.location}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {a.type} · {format(new Date(a.timestamp), 'MMM d, yyyy h:mm a')}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="sm:max-w-sm"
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
            <DialogTitle>Log Activity</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="type" render={({ field }) => (
                <FormItem>
                  <FormLabel>Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="Call">Call</SelectItem>
                      <SelectItem value="Message">Message</SelectItem>
                      <SelectItem value="Meeting">Meeting</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="subject" render={({ field }) => (
                <FormItem>
                  <FormLabel>Subject</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="location" render={({ field }) => (
                <FormItem>
                  <FormLabel>Location (optional)</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit">Log</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </>
  )
}
