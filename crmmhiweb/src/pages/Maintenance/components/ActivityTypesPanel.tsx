import { useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { Plus, Pencil, Search } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { useActivityTypeStore } from '@/store/useActivityTypeStore'
import { useAuthStore } from '@/store/useAuthStore'
import { getErrorMessage } from '@/services/api'
import { PanelHeader } from './PanelHeader'

const schema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  category: z.string().max(100).optional(),
  description: z.string().max(200).optional(),
  sequenceNo: z.number().int().min(0),
})
type FormValues = z.infer<typeof schema>

const ALL_CATEGORIES = '__all__'

const SUGGESTED_CATEGORIES = ['Communication', 'Engagement', 'Sales', 'Follow-up', 'Other']

export function ActivityTypesPanel() {
  const { activityTypes, isLoading, fetch, create, edit, disable, enable } = useActivityTypeStore()
  const user = useAuthStore((s) => s.user)
  const canEdit = user?.role === 'Admin' || user?.role === 'CoAdmin'

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>(ALL_CATEGORIES)
  const [open, setOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [confirmToggle, setConfirmToggle] = useState<{ id: number; current: boolean; name: string } | null>(null)

  useEffect(() => {
    void fetch()
  }, [fetch])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', category: '', description: '', sequenceNo: 0 },
  })

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return activityTypes.filter((a) => {
      const matchesSearch =
        !term ||
        a.name.toLowerCase().includes(term) ||
        (a.category ?? '').toLowerCase().includes(term)
      const matchesCategory =
        categoryFilter === ALL_CATEGORIES || (a.category ?? '') === categoryFilter
      return matchesSearch && matchesCategory
    })
  }, [activityTypes, search, categoryFilter])

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const a of activityTypes) {
      if (a.category) set.add(a.category)
    }
    return Array.from(set).sort()
  }, [activityTypes])

  const categorySuggestions = useMemo(() => {
    const seen = new Set<string>()
    const out: string[] = []
    for (const c of [...SUGGESTED_CATEGORIES, ...categories]) {
      const key = c.toLowerCase()
      if (!seen.has(key)) {
        seen.add(key)
        out.push(c)
      }
    }
    return out
  }, [categories])

  const activeCount = activityTypes.filter((a) => a.isActive).length

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true)
    try {
      if (editingId !== null) {
        const existing = activityTypes.find((a) => a.id === editingId)
        if (!existing) throw new Error('Activity type not found')
        await edit({
          id: editingId,
          name: values.name,
          category: values.category ?? null,
          description: values.description ?? null,
          sequenceNo: values.sequenceNo,
          isActive: existing.isActive,
        })
        toast.success('Activity type updated')
      } else {
        await create({
          name: values.name,
          category: values.category ?? null,
          description: values.description ?? null,
          sequenceNo: values.sequenceNo,
        })
        toast.success('Activity type created')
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
    form.reset({ name: '', category: '', description: '', sequenceNo: 0 })
    setOpen(true)
  }

  const openEdit = (id: number) => {
    const target = activityTypes.find((a) => a.id === id)
    if (!target) return
    setEditingId(id)
    form.reset({
      name: target.name,
      category: target.category ?? '',
      description: target.description ?? '',
      sequenceNo: target.sequenceNo,
    })
    setOpen(true)
  }

  const handleDialogOpenChange = (next: boolean) => {
    setOpen(next)
    if (!next) {
      setEditingId(null)
      form.reset({ name: '', category: '', description: '', sequenceNo: 0 })
    }
  }

  const handleToggle = (id: number, current: boolean, name: string) => {
    setConfirmToggle({ id, current, name })
  }

  const handleConfirmToggle = async () => {
    if (!confirmToggle) return
    try {
      if (confirmToggle.current) {
        await disable(confirmToggle.id)
        toast.success('Activity type disabled')
      } else {
        await enable(confirmToggle.id)
        toast.success('Activity type enabled')
      }
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setConfirmToggle(null)
    }
  }

  return (
    <div className="space-y-4">
      <PanelHeader
        title="Activity Types"
        description="Manage the activity types your organization can log against deals."
        action={
          canEdit ? (
            <Button size="sm" onClick={openCreate} className="gap-2">
              <Plus className="h-4 w-4" /> Add Type
            </Button>
          ) : null
        }
      />

      <div className="flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={categoryFilter} onValueChange={setCategoryFilter}>
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_CATEGORIES}>All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <p className="text-muted-foreground">Loading...</p>
      ) : (
        <Card className="border-border/60 shadow-sm">
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b">
            <p className="text-xs text-muted-foreground">
              Activities your team can log against deals (calls, meetings, follow-ups, etc.).
            </p>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge variant="secondary">Total {activityTypes.length}</Badge>
              <Badge className="border border-emerald-200 bg-emerald-50 text-emerald-700">
                Active {activeCount}
              </Badge>
            </div>
          </div>
          <CardContent className="p-0">
            <div className="divide-y">
              {filtered.map((a) => (
                <div key={a.id} className="flex items-center justify-between p-4 gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{a.name}</span>
                      {a.category && (
                        <Badge variant="outline" className="text-xs">
                          {a.category}
                        </Badge>
                      )}
                      {a.isSystemDefault && (
                        <Badge variant="secondary" className="text-xs">
                          Default
                        </Badge>
                      )}
                      {!a.isActive && (
                        <Badge variant="secondary" className="text-xs">
                          Inactive
                        </Badge>
                      )}
                    </div>
                    {a.description && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{a.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={a.isActive}
                      disabled={!canEdit}
                      onCheckedChange={() => handleToggle(a.id, a.isActive, a.name)}
                    />
                    {canEdit && (
                      <Button
                        variant="outline"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => openEdit(a.id)}
                        aria-label={`Edit ${a.name}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              {filtered.length === 0 && (
                <p className="p-6 text-center text-sm text-muted-foreground">
                  {activityTypes.length === 0
                    ? 'No activity types yet. Add your first one.'
                    : 'No activity types match the current filters.'}
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <ConfirmDialog
        open={confirmToggle !== null}
        onOpenChange={(next) => {
          if (!next) setConfirmToggle(null)
        }}
        title={confirmToggle && confirmToggle.current ? 'Disable Activity Type' : 'Enable Activity Type'}
        description={
          confirmToggle && confirmToggle.current
            ? `"${confirmToggle?.name}" will no longer appear in the create-activity dropdown. Historical activities are preserved.`
            : `"${confirmToggle?.name}" will become available again in the create-activity dropdown.`
        }
        confirmLabel={confirmToggle && confirmToggle.current ? 'Disable' : 'Enable'}
        variant={confirmToggle && confirmToggle.current ? 'destructive' : 'default'}
        onConfirm={handleConfirmToggle}
      />

      <Dialog open={open && canEdit} onOpenChange={handleDialogOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{editingId !== null ? 'Edit Activity Type' : 'New Activity Type'}</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Site Visit" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Category (optional)</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Engagement"
                        list="activity-type-category-suggestions"
                        autoComplete="off"
                        {...field}
                      />
                    </FormControl>
                    <datalist id="activity-type-category-suggestions">
                      {categorySuggestions.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                    <p className="text-xs text-muted-foreground">
                      Pick a suggestion or type your own.
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="Short description" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sequenceNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sequence</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min={0}
                        value={field.value}
                        onChange={(e) => field.onChange(Number(e.target.value) || 0)}
                        onBlur={field.onBlur}
                        name={field.name}
                        ref={field.ref}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => handleDialogOpenChange(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting
                    ? editingId !== null
                      ? 'Saving...'
                      : 'Creating...'
                    : editingId !== null
                      ? 'Save Changes'
                      : 'Create'}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
