import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { PlusCircle, X, Search, MapPin, Briefcase } from 'lucide-react'
import { Button } from '@/components/ui/button'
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
import { tasksService } from '@/services/tasksService'
import { taskRelationItinerariesService } from '@/services/taskRelationItinerariesService'
import { opportunitiesService } from '@/services/opportunitiesService'
import { itinerariesService } from '@/services/itinerariesService'
import { getErrorMessage } from '@/services/api'
import type { OpportunityResponse } from '@/types/opportunity.types'
import type { ItineraryResponse } from '@/types/itinerary.types'

const schema = z.object({
  description: z.string().min(1, 'Description is required'),
  priority: z.string().min(1, 'Priority is required'),
  completeAt: z.string().min(1, 'Due date is required'),
})

type FormValues = z.infer<typeof schema>

const dialogStyle = {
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
}

interface NewTaskModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}

export function NewTaskModal({ open, onOpenChange, onSuccess }: NewTaskModalProps) {
  const [isLoading, setIsLoading] = useState(false)

  // Prospect picker
  const [opportunityId, setOpportunityId] = useState<string | null>(null)
  const [opportunityName, setOpportunityName] = useState('')
  const [showOpportunityPicker, setShowOpportunityPicker] = useState(false)
  const [opportunitySearch, setOpportunitySearch] = useState('')
  const [opportunityResults, setOpportunityResults] = useState<OpportunityResponse[]>([])

  // Itinerary picker
  const [itineraryId, setItineraryId] = useState('')
  const [itineraryName, setItineraryName] = useState('')
  const [showItineraryPicker, setShowItineraryPicker] = useState(false)
  const [itinerarySearch, setItinerarySearch] = useState('')
  const [allItineraries, setAllItineraries] = useState<ItineraryResponse[]>([])

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { description: '', priority: 'Medium', completeAt: '' },
  })

  // Fetch itineraries once when dialog opens
  useEffect(() => {
    if (open) {
      itinerariesService.getAll(1, 100).then((res) => setAllItineraries(res.data.items)).catch(() => {})
    }
  }, [open])

  const filteredItineraries = itinerarySearch
    ? allItineraries.filter((i) => i.title.toLowerCase().includes(itinerarySearch.toLowerCase()))
    : allItineraries

  const handleOpportunitySearch = async (text: string) => {
    setOpportunitySearch(text)
    try {
      const res = await opportunitiesService.getByOrganizationAndUser(1, 20, text || undefined)
      setOpportunityResults(res.data.items)
    } catch {
      // ignore
    }
  }

  const openOpportunityPicker = () => {
    void opportunitiesService.getByOrganizationAndUser(1, 20).then((res) => setOpportunityResults(res.data.items)).catch(() => {})
    setShowOpportunityPicker(true)
  }

  const resetPickers = () => {
    setOpportunityId(null)
    setOpportunityName('')
    setShowOpportunityPicker(false)
    setOpportunitySearch('')
    setOpportunityResults([])
    setItineraryId('')
    setItineraryName('')
    setShowItineraryPicker(false)
    setItinerarySearch('')
  }

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      form.reset()
      resetPickers()
    }
    onOpenChange(open)
  }

  const onSubmit = async (values: FormValues) => {
    setIsLoading(true)
    try {
      const newTask = await tasksService.create({
        description: values.description,
        opportunityId: opportunityId,
        priority: values.priority,
        completeAt: new Date(values.completeAt).toISOString(),
      })
      if (itineraryId) {
        await taskRelationItinerariesService.create({ itineraryId, taskId: newTask.data.id })
      }
      toast.success('Task created')
      onOpenChange(false)
      form.reset()
      resetPickers()
      onSuccess?.()
    } catch (error) {
      toast.error(getErrorMessage(error))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-lg" style={dialogStyle}>
        <DialogHeader>
          <DialogTitle>New Task</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">

            <FormField control={form.control} name="description" render={({ field }) => (
              <FormItem>
                <FormLabel>Description *</FormLabel>
                <FormControl><Textarea rows={3} {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />

            <div className="grid grid-cols-2 gap-4">
              <FormField control={form.control} name="priority" render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                    <SelectContent>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="completeAt" render={({ field }) => (
                <FormItem>
                  <FormLabel>Due Date *</FormLabel>
                  <FormControl><Input type="date" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>

            {/* ── Prospect (optional) ── */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Prospect (optional)</label>

              {opportunityId && opportunityName ? (
                /* Selected state */
                <div className="flex items-center gap-2">
                  <div className="flex flex-1 items-center gap-2 rounded-md border px-3 py-2 text-sm">
                    <Briefcase className="h-4 w-4 shrink-0 text-[#047857]" />
                    <span className="flex-1 truncate font-medium">{opportunityName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setOpportunityId(null); setOpportunityName('') }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : !showOpportunityPicker ? (
                /* Closed state — select button */
                <button
                  type="button"
                  onClick={openOpportunityPicker}
                  className="flex w-full items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold text-[#047857] hover:bg-accent"
                >
                  <PlusCircle className="h-4 w-4" />
                  Select a prospect
                </button>
              ) : (
                /* Open state — inline search + list */
                <div className="rounded-md border">
                  <div className="flex items-center gap-2 border-b px-3 py-2">
                    <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <input
                      autoFocus
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                      placeholder="Search prospects…"
                      value={opportunitySearch}
                      onChange={(e) => void handleOpportunitySearch(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => { setShowOpportunityPicker(false); setOpportunitySearch('') }}
                    >
                      <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    </button>
                  </div>
                  <div className="max-h-36 overflow-y-auto">
                    {/* None option */}
                    <button
                      type="button"
                      className="flex w-full items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:bg-accent"
                      onClick={() => { setOpportunityId(null); setOpportunityName(''); setShowOpportunityPicker(false); setOpportunitySearch('') }}
                    >
                      <X className="h-3.5 w-3.5" /> None
                    </button>
                    {opportunityResults.map((opp) => (
                      <button
                        key={opp.id}
                        type="button"
                        className="flex w-full items-center gap-2 border-t px-3 py-2 text-left text-sm hover:bg-accent"
                        onClick={() => {
                          setOpportunityId(opp.id)
                          setOpportunityName(opp.name)
                          setShowOpportunityPicker(false)
                          setOpportunitySearch('')
                        }}
                      >
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#047857]/10">
                          <Briefcase className="h-3 w-3 text-[#047857]" />
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <div className="truncate font-medium">{opp.name}</div>
                          {opp.description && <div className="truncate text-xs text-muted-foreground">{opp.description}</div>}
                        </div>
                      </button>
                    ))}
                    {opportunityResults.length === 0 && (
                      <div className="px-3 py-4 text-center text-xs text-muted-foreground">No prospects found</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* ── Itinerary (optional) ── */}
            <div className="space-y-1.5">
              <label className="text-sm font-medium">Itinerary (optional)</label>

              {itineraryId && itineraryName ? (
                /* Selected state */
                <div className="flex items-center gap-2">
                  <div className="flex flex-1 items-center gap-2 rounded-md border px-3 py-2 text-sm">
                    <MapPin className="h-4 w-4 shrink-0 text-[#047857]" />
                    <span className="flex-1 truncate font-medium">{itineraryName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setItineraryId(''); setItineraryName('') }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border text-muted-foreground hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : !showItineraryPicker ? (
                /* Closed state — select button */
                <button
                  type="button"
                  onClick={() => setShowItineraryPicker(true)}
                  className="flex w-full items-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold text-[#047857] hover:bg-accent"
                >
                  <PlusCircle className="h-4 w-4" />
                  Select an itinerary
                </button>
              ) : (
                /* Open state — inline search + list */
                <div className="rounded-md border">
                  <div className="flex items-center gap-2 border-b px-3 py-2">
                    <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
                    <input
                      autoFocus
                      className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
                      placeholder="Search itineraries…"
                      value={itinerarySearch}
                      onChange={(e) => setItinerarySearch(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => { setShowItineraryPicker(false); setItinerarySearch('') }}
                    >
                      <X className="h-4 w-4 text-muted-foreground hover:text-foreground" />
                    </button>
                  </div>
                  <div className="max-h-36 overflow-y-auto">
                    {filteredItineraries.map((itin) => (
                      <button
                        key={itin.id}
                        type="button"
                        className="flex w-full items-center gap-2 border-t px-3 py-2 text-left text-sm hover:bg-accent first:border-t-0"
                        onClick={() => {
                          setItineraryId(String(itin.id))
                          setItineraryName(itin.title)
                          setShowItineraryPicker(false)
                          setItinerarySearch('')
                        }}
                      >
                        <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#047857]/10">
                          <MapPin className="h-3 w-3 text-[#047857]" />
                        </div>
                        <div className="flex-1 overflow-hidden">
                          <div className="truncate font-medium">{itin.title}</div>
                          <div className="text-xs text-muted-foreground">
                            {itin.status} · {new Date(itin.createdDate).toLocaleDateString()}
                          </div>
                        </div>
                      </button>
                    ))}
                    {filteredItineraries.length === 0 && (
                      <div className="px-3 py-4 text-center text-xs text-muted-foreground">No itineraries found</div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => handleOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving...' : 'Create Task'}
              </Button>
            </div>

          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
