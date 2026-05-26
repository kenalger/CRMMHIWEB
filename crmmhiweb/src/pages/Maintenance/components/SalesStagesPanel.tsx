import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Plus, ChevronUp, ChevronDown, Pencil } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { SearchBar } from '@/components/shared/SearchBar'
import { useSalesStageStore } from '@/store/useSalesStageStore'
import { useAuthStore } from '@/store/useAuthStore'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { getErrorMessage } from '@/services/api'
import { PanelHeader } from './PanelHeader'

const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().max(500, 'Description is too long').optional().or(z.literal('')),
})
type FormValues = z.infer<typeof schema>

export function SalesStagesPanel() {
  const { stages, isLoading, fetchStages, createStage, updateStage, reorderStages } = useSalesStageStore()
  const user = useAuthStore((s) => s.user)
  const canEdit = user?.role === 'Admin' || user?.role === 'CoAdmin' || user?.role === 'Supervisor'
  const [search, setSearch] = useState('')
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmToggle, setConfirmToggle] = useState<{ id: number; current: boolean; name: string; description: string | null; displayOrder: number } | null>(null)

  useEffect(() => {
    void fetchStages(search || undefined)
  }, [fetchStages, search])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', description: '' },
  })

  const sortedStages = useMemo(
    () => [...stages].sort((a, b) => a.displayOrder - b.displayOrder),
    [stages],
  )
  const activeCount = sortedStages.filter((stage) => stage.isActive).length

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true)
    try {
      const description = values.description?.trim() || null
      if (editingId !== null) {
        const existing = stages.find((s) => s.id === editingId)
        if (!existing) throw new Error('Stage not found')
        await updateStage(editingId, {
          name: values.name,
          description,
          displayOrder: existing.displayOrder,
          isActive: existing.isActive,
        })
        toast.success('Stage updated')
      } else {
        await createStage({ name: values.name, description })
        toast.success('Stage created')
      }
      form.reset({ name: '', description: '' })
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
    form.reset({ name: '', description: '' })
    setOpen(true)
  }

  const openEdit = (id: number, name: string, description: string | null | undefined) => {
    setEditingId(id)
    form.reset({ name, description: description ?? '' })
    setOpen(true)
  }

  const handleDialogOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) {
      setEditingId(null)
      form.reset({ name: '', description: '' })
    }
  }

  const handleToggleActive = (id: number, current: boolean, name: string, description: string | null | undefined, displayOrder: number) => {
    setConfirmToggle({ id, current, name, description: description ?? null, displayOrder })
  }

  const handleConfirmToggle = async () => {
    if (!confirmToggle) return
    try {
      await updateStage(confirmToggle.id, {
        name: confirmToggle.name,
        description: confirmToggle.description,
        displayOrder: confirmToggle.displayOrder,
        isActive: !confirmToggle.current,
      })
      toast.success(`Stage ${!confirmToggle.current ? 'activated' : 'deactivated'}`)
    } catch {
      toast.error('Failed to update stage')
    } finally {
      setConfirmToggle(null)
    }
  }

  const handleMoveUp = async (index: number) => {
    if (index <= 0) return
    const newOrder = [...sortedStages]
    ;[newOrder[index - 1], newOrder[index]] = [newOrder[index], newOrder[index - 1]]
    try {
      await reorderStages(newOrder.map((s) => s.id))
      toast.success('Stages reordered')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  const handleMoveDown = async (index: number) => {
    if (index >= sortedStages.length - 1) return
    const newOrder = [...sortedStages]
    ;[newOrder[index], newOrder[index + 1]] = [newOrder[index + 1], newOrder[index]]
    try {
      await reorderStages(newOrder.map((s) => s.id))
      toast.success('Stages reordered')
    } catch (error) {
      toast.error(getErrorMessage(error))
    }
  }

  return (
    <div className="space-y-4">
      <PanelHeader
        title="Sales Stages"
        description="Manage your pipeline stages"
        action={
          canEdit ? (
            <Button size="sm" onClick={openCreate} className="gap-2">
              <Plus className="h-4 w-4" /> Add Stage
            </Button>
          ) : null
        }
      />
      <SearchBar placeholder="Search by name or description..." onSearch={setSearch} />
      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <Card className="border-border/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div className="space-y-1">
              <CardTitle className="text-base">Pipeline Stages</CardTitle>
              <CardDescription>Reorder stages to reflect your sales process.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary">Total {sortedStages.length}</Badge>
              <Badge className="border border-emerald-200 bg-emerald-50 text-emerald-700">
                Active {activeCount}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {sortedStages.map((stage, index) => (
                <div
                  key={stage.id}
                  className="group flex items-center justify-between gap-4 p-4 transition-colors hover:bg-muted/40"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex flex-col items-center rounded-md border bg-muted/40 p-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5"
                        disabled={index === 0 || !canEdit || !!search}
                        onClick={() => void handleMoveUp(index)}
                      >
                        <ChevronUp className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-5 w-5"
                        disabled={index === sortedStages.length - 1 || !canEdit || !!search}
                        onClick={() => void handleMoveDown(index)}
                      >
                        <ChevronDown className="h-3 w-3" />
                      </Button>
                    </div>
                    <Badge variant="outline" className="h-6 px-2 text-xs text-muted-foreground">
                      #{stage.displayOrder}
                    </Badge>
                    <div className="space-y-0.5 min-w-0">
                      <div className="text-sm font-semibold truncate">{stage.name}</div>
                      {stage.description ? (
                        <div className="text-xs text-muted-foreground line-clamp-2">{stage.description}</div>
                      ) : (
                        <div className="text-xs text-muted-foreground">
                          {stage.isActive ? 'Active stage' : 'Inactive stage'}
                        </div>
                      )}
                    </div>
                    {!stage.isActive && <Badge variant="secondary" className="text-xs">Inactive</Badge>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Switch
                      checked={stage.isActive}
                      disabled={!canEdit}
                      onCheckedChange={() => handleToggleActive(stage.id, stage.isActive, stage.name, stage.description, stage.displayOrder)}
                    />
                    {canEdit && (
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(stage.id, stage.name, stage.description)}
                        aria-label={`Edit ${stage.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              {stages.length === 0 && (
                <div className="p-6 text-center text-sm text-muted-foreground">
                  {search ? 'No stages match your search.' : 'No stages yet. Add your first stage to get started.'}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={confirmToggle !== null}
        onOpenChange={(open) => { if (!open) setConfirmToggle(null) }}
        title={confirmToggle && !confirmToggle.current ? 'Activate Stage' : 'Deactivate Stage'}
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
            <DialogTitle>{editingId !== null ? 'Edit Sales Stage' : 'New Sales Stage'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Stage Name</FormLabel>
                  <FormControl><Input placeholder="e.g. Negotiation" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="What does this stage represent?"
                      rows={3}
                      {...field}
                      value={field.value ?? ''}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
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
