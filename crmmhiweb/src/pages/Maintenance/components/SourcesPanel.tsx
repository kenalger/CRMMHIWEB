import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Plus, Pencil } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { useSourceStore } from '@/store/useSourceStore'
import { useAuthStore } from '@/store/useAuthStore'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { getErrorMessage } from '@/services/api'
import { PanelHeader } from './PanelHeader'

const schema = z.object({ name: z.string().min(1, 'Name is required') })
type FormValues = z.infer<typeof schema>

export function SourcesPanel() {
  const { sources, isLoading, fetchSources, createSource, updateSource } = useSourceStore()
  const user = useAuthStore((s) => s.user)
  const canEdit = user?.role === 'Admin' || user?.role === 'CoAdmin' || user?.role === 'Supervisor'
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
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
      if (editingId !== null) {
        const existing = sources.find((s) => s.id === editingId)
        if (!existing) throw new Error('Source not found')
        await updateSource(editingId, { name: values.name, isActive: existing.isActive })
        toast.success('Source updated')
      } else {
        await createSource({ name: values.name })
        toast.success('Source created')
      }
      form.reset()
      setEditingId(null)
      setOpen(false)
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  const openCreate = () => {
    setEditingId(null)
    form.reset({ name: '' })
    setOpen(true)
  }

  const openEdit = (id: number, name: string) => {
    setEditingId(id)
    form.reset({ name })
    setOpen(true)
  }

  const handleDialogOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) {
      setEditingId(null)
      form.reset({ name: '' })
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

  const activeCount = sources.filter((s) => s.isActive).length

  return (
    <div className="space-y-4">
      <PanelHeader
        title="Lead Sources"
        description="Manage contact lead sources"
        action={
          canEdit ? (
            <Button size="sm" onClick={openCreate} className="gap-2">
              <Plus className="h-4 w-4" /> Add Source
            </Button>
          ) : null
        }
      />
      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <Card className="border-border/60 shadow-sm">
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b">
            <p className="text-xs text-muted-foreground">
              Where deals and contacts originate. Inactive sources stay on past records but stop appearing in new ones.
            </p>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant="secondary">Total {sources.length}</Badge>
              <Badge className="border border-emerald-200 bg-emerald-50 text-emerald-700">
                Active {activeCount}
              </Badge>
            </div>
          </div>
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
                      disabled={!canEdit}
                      onCheckedChange={() => handleToggleActive(source.id, source.isActive, source.name)}
                    />
                    {canEdit && (
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(source.id, source.name)}
                        aria-label={`Edit ${source.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              {sources.length === 0 && (
                <p className="p-6 text-center text-sm text-muted-foreground">
                  No sources yet. Add your first source.
                </p>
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
      <Dialog open={open && canEdit} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>{editingId !== null ? 'Edit Lead Source' : 'New Lead Source'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem><FormLabel>Source Name</FormLabel><FormControl><Input placeholder="e.g. Referral" {...field} /></FormControl><FormMessage /></FormItem>
              )} />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => handleDialogOpenChange(false)}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? editingId !== null ? 'Saving...' : 'Creating...'
                    : editingId !== null ? 'Save Changes' : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
