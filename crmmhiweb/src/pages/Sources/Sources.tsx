import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Plus } from 'lucide-react'
import { PageHeader } from '@/components/shared/PageHeader'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useSourceStore } from '@/store/useSourceStore'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { getErrorMessage } from '@/services/api'

const schema = z.object({ name: z.string().min(1, 'Name is required') })
type FormValues = z.infer<typeof schema>

export function Sources() {
  const { sources, isLoading, fetchSources, createSource, updateSource } = useSourceStore()
  const [open, setOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmToggle, setConfirmToggle] = useState<{ id: number; current: boolean; name: string } | null>(null)

  useEffect(() => { void fetchSources() }, [fetchSources])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
  })

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true)
    try {
      await createSource({ name: values.name })
      toast.success('Source created')
      form.reset()
      setOpen(false)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleActive = (id: number, current: boolean, name: string) => {
    setConfirmToggle({ id, current, name })
  }

  const handleConfirmToggle = async () => {
    if (!confirmToggle) return
    try {
      await updateSource(confirmToggle.id, { name: confirmToggle.name, isActive: !confirmToggle.current })
      toast.success(`Source ${!confirmToggle.current ? 'activated' : 'deactivated'}`)
    } catch {
      toast.error('Failed to update source')
    } finally {
      setConfirmToggle(null)
    }
  }

  return (
    <div className="space-y-4 max-w-2xl">
      <PageHeader
        title="Lead Sources"
        description="Manage contact lead sources"
        action={
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Add Source
          </Button>
        }
      />
      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <Card>
          <CardContent className="p-0">
            <div className="divide-y">
              {sources.map((source) => (
                <div key={source.id} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-sm">{source.name}</span>
                    {!source.isActive && <Badge variant="secondary" className="text-xs">Inactive</Badge>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={source.isActive}
                      onCheckedChange={() => handleToggleActive(source.id, source.isActive, source.name)}
                    />
                  </div>
                </div>
              ))}
              {sources.length === 0 && (
                <p className="p-4 text-sm text-muted-foreground">No sources yet. Add your first source.</p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={confirmToggle !== null}
        onOpenChange={(open) => { if (!open) setConfirmToggle(null) }}
        title={confirmToggle && !confirmToggle.current ? 'Activate Source' : 'Deactivate Source'}
        description={confirmToggle && !confirmToggle.current
          ? `Are you sure you want to activate "${confirmToggle?.name}"?`
          : `Are you sure you want to deactivate "${confirmToggle?.name}"?`}
        confirmLabel={confirmToggle && !confirmToggle.current ? 'Activate' : 'Deactivate'}
        variant="default"
        onConfirm={handleConfirmToggle}
      />
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader><DialogTitle>New Lead Source</DialogTitle></DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Source Name</FormLabel><FormControl><Input placeholder="e.g. Referral" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Create'}</Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
